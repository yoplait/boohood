#!/usr/bin/env python3
"""Start a local stdio MCP server, run the MCP handshake and list its tools.

Usage: python3 probe.py <name> <command> [args...]
Prints the server name, version and tool names, or the error. Used to check that
the servers in mcp.workspace.json start before Kiro connects to them.
"""
import json, subprocess, sys, threading, queue

name, cmd = sys.argv[1], sys.argv[2:]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
q: "queue.Queue[str]" = queue.Queue()
threading.Thread(target=lambda: [q.put(l) for l in p.stdout], daemon=True).start()

def send(msg):
    p.stdin.write(json.dumps(msg) + "\n"); p.stdin.flush()

def recv(want_id, timeout=120):
    while True:
        line = q.get(timeout=timeout)
        try:
            m = json.loads(line)
        except json.JSONDecodeError:
            continue
        if m.get("id") == want_id:
            return m

try:
    send({"jsonrpc": "2.0", "id": 1, "method": "initialize",
          "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                     "clientInfo": {"name": "boohood-probe", "version": "1"}}})
    init = recv(1)
    send({"jsonrpc": "2.0", "method": "notifications/initialized"})
    send({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
    tools = recv(2).get("result", {}).get("tools", [])
    info = init.get("result", {}).get("serverInfo", {})
    print(f"OK   {name}: {info.get('name')} {info.get('version')} — {len(tools)} tools: "
          + ", ".join(t["name"] for t in tools[:12]) + (" …" if len(tools) > 12 else ""))
except Exception as e:  # noqa: BLE001
    err = p.stderr.read(400) if p.poll() is not None else ""
    print(f"FAIL {name}: {type(e).__name__} {e} {err.strip()[:300]}")
finally:
    p.kill()
