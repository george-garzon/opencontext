#!/usr/bin/env python3
"""Assemble a standard PNG-backed ICNS container without external dependencies."""
import pathlib, struct, sys
root=pathlib.Path(sys.argv[1])
entries=[('icp4','16x16'),('icp5','32x32'),('icp6','32x32@2x'),('ic07','128x128'),('ic08','256x256'),('ic09','512x512'),('ic10','512x512@2x'),('ic11','16x16@2x'),('ic12','32x32@2x'),('ic13','128x128@2x'),('ic14','256x256@2x')]
chunks=[]
for kind,name in entries:
    payload=(root/f'icon_{name}.png').read_bytes()
    assert payload.startswith(b'\x89PNG\r\n\x1a\n')
    chunks.append(kind.encode()+struct.pack('>I',8+len(payload))+payload)
payload=b''.join(chunks)
pathlib.Path(sys.argv[2]).write_bytes(b'icns'+struct.pack('>I',8+len(payload))+payload)
