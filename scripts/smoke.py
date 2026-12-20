#!/usr/bin/env python3
"""Isolated process-level service + MCP test. Never reads Keychain or client configs."""
import json, os, pathlib, socket, subprocess, tempfile, time, sys
repo = pathlib.Path(__file__).resolve().parents[1]
bin_dir = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else repo / '.build/debug'
with tempfile.TemporaryDirectory(prefix='oc-smoke-') as home:
    env = dict(os.environ, OPENCONTEXT_HOME=home, OPENCONTEXT_OWNER_TOKEN='fixture-owner')
    service = None
    def start():
        global service
        service = subprocess.Popen([str(bin_dir / 'opencontext-service')], env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        for _ in range(100):
            if service.poll() is not None:
                raise RuntimeError(f'service exited {service.returncode}: {service.stderr.read().decode()}')
            try:
                return call('status')
            except (FileNotFoundError, ConnectionRefusedError):
                time.sleep(.03)
        raise RuntimeError('service did not become available')
    def call(action, params=None, token='fixture-owner'):
        with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as sock:
            sock.settimeout(5)
            sock.connect(home + '/service.sock')
            sock.sendall((json.dumps(dict(token=token, action=action, params=params or {}))+'\n').encode())
            data=b''
            while b'\n' not in data:
                data += sock.recv(8192)
            result=json.loads(data.split(b'\n')[0])
            if 'error' in result:
                raise ValueError(result['error'])
            return result
    def mcp(token, tool, arguments):
        frames = [dict(jsonrpc='2.0',id=1,method='initialize',params=dict(protocolVersion='2025-06-18',capabilities={},clientInfo=dict(name='fixture',version='1'))), dict(jsonrpc='2.0',method='notifications/initialized'), dict(jsonrpc='2.0',id=2,method='tools/call',params=dict(name=tool,arguments=arguments))]
        output = subprocess.run([str(bin_dir/'opencontext'),'mcp','serve'],env=dict(env,OPENCONTEXT_TOKEN=token),input=''.join(json.dumps(f)+'\n' for f in frames),text=True,capture_output=True,check=True,timeout=10)
        responses=[json.loads(line) for line in output.stdout.splitlines()]
        assert len(responses)==2, responses
        result=responses[-1]['result']
        assert not result['isError'], result
        return json.loads(result['content'][0]['text'])
    try:
        start()
        project=call('create_project',dict(name='Smoke fixture',root=home))['id']
        for client,token in [('Claude Code','fixture-claude'),('Codex','fixture-codex')]:
            call('grant',dict(project_id=project,client=client,grant_token=token))
        proposal=mcp('fixture-claude','propose_memory',dict(project_id=project,type='decision',content='Use reusable design tokens',source_reference='fixture://smoke'))
        assert not mcp('fixture-codex','search_memories',dict(project_id=project,query='tokens'))['memories']
        call('review',dict(id=proposal['id'],status='approved'))
        assert len(mcp('fixture-codex','search_memories',dict(project_id=project,query='tokens'))['memories'])==1
        service.terminate(); service.wait(timeout=5); start()
        assert len(mcp('fixture-codex','get_project_context',dict(project_id=project))['memories'])==1
        try:
            call('search',dict(project_id='unauthorized',query='tokens'),token='fixture-codex')
            raise AssertionError('scope bypass')
        except ValueError:
            pass
        call('delete',dict(id=proposal['id']))
        assert not mcp('fixture-codex','search_memories',dict(project_id=project,query='tokens'))['memories']
        # Malformed stdio must produce a protocol error, never corrupt stdout.
        parsed=subprocess.run([str(bin_dir/'opencontext'),'mcp','serve'],env=dict(env,OPENCONTEXT_TOKEN='fixture-codex'),input='invalid-json\n',text=True,capture_output=True,check=True)
        assert json.loads(parsed.stdout)['error']['code']==-32700
        assert pathlib.Path(home).stat().st_mode & 0o777 == 0o700
        assert pathlib.Path(home,'service.sock').stat().st_mode & 0o777 == 0o600
        print('PASS: real Unix socket, two MCP bridge processes, review, restart, scope denial, deletion, malformed JSON, private permissions')
    finally:
        if service and service.poll() is None:
            service.terminate(); service.wait(timeout=5)
