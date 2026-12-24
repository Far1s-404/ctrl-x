#!/usr/bin/env python3
"""Ctrl-X contact endpoint.

Receives the site's contact form over POST /api/contact, keeps a copy on disk,
and mails it to hello@ctrl-x.tech through the domain's own mail routing.

No third-party dependencies: http.server + smtplib from the standard library.
"""
import json
import os
import smtplib
import socket
import ssl
import time
import uuid
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOST = "127.0.0.1"
PORT = 8791
LEADS = Path("/var/lib/ctrlx-form/leads.jsonl")
TO = "hello@ctrl-x.tech"
FROM = "Ctrl-X site <hello@ctrl-x.tech>"
ENVELOPE = "bounce@forms.ctrl-x.tech"
MX_HOSTS = ["route1.mx.cloudflare.net", "route2.mx.cloudflare.net", "route3.mx.cloudflare.net"]
MAX_BYTES = 64 * 1024
FIELDS = ("name", "phone", "email", "business", "topic", "budget", "message", "lang", "page")

_hits = {}


def rate_limited(ip):
    now = time.time()
    window = [t for t in _hits.get(ip, []) if now - t < 600]
    window.append(now)
    _hits[ip] = window
    return len(window) > 8


def clean(value, limit=2000):
    return " ".join(str(value or "").split())[:limit]


def send_mail(lead):
    msg = EmailMessage()
    who = lead["business"] or lead["name"]
    msg["Subject"] = f"New enquiry: {who} — {lead['topic'] or 'no topic'}"
    msg["From"] = FROM
    msg["To"] = TO
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain="ctrl-x.tech")
    if "@" in lead["email"]:
        msg["Reply-To"] = lead["email"]
    body = [
        f"Name:     {lead['name']}",
        f"Phone:    {lead['phone']}",
        f"Email:    {lead['email'] or '-'}",
        f"Business: {lead['business'] or '-'}",
        f"Topic:    {lead['topic'] or '-'}",
        f"Budget:   {lead.get('budget') or '-'}",
        f"Language: {lead['lang']}",
        f"Page:     {lead['page']}",
        "",
        "Message:",
        lead["message"] or "-",
        "",
        f"Lead id: {lead['id']}",
        f"Received: {lead['received']}",
    ]
    msg.set_content("\n".join(body))

    ctx = ssl.create_default_context()
    last = None
    for host in MX_HOSTS:
        try:
            with smtplib.SMTP(host, 25, timeout=15) as s:
                s.ehlo("ctrl-x.tech")
                try:
                    s.starttls(context=ctx)
                    s.ehlo("ctrl-x.tech")
                except smtplib.SMTPException:
                    pass
                s.sendmail(ENVELOPE, [TO], msg.as_string())
            return True, None
        except Exception as exc:  # try the next MX
            last = f"{host}: {type(exc).__name__}: {exc}"
    return False, last


class Handler(BaseHTTPRequestHandler):
    server_version = "ctrlx-form"
    sys_version = ""

    def _json(self, code, payload):
        body = json.dumps(payload).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith("/api/contact"):
            self._json(405, {"ok": False, "error": "method_not_allowed"})
        else:
            self._json(404, {"ok": False, "error": "not_found"})

    def do_POST(self):
        if not self.path.startswith("/api/contact"):
            self._json(404, {"ok": False, "error": "not_found"})
            return
        ip = self.headers.get("CF-Connecting-IP") or self.client_address[0]
        if rate_limited(ip):
            self._json(429, {"ok": False, "error": "too_many"})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BYTES:
            self._json(400, {"ok": False, "error": "bad_size"})
            return
        try:
            raw = json.loads(self.rfile.read(length).decode("utf-8", "replace"))
        except Exception:
            self._json(400, {"ok": False, "error": "bad_json"})
            return
        if not isinstance(raw, dict):
            self._json(400, {"ok": False, "error": "bad_json"})
            return
        if clean(raw.get("website")):
            self._json(200, {"ok": True})  # honeypot: pretend success
            return

        lead = {k: clean(raw.get(k)) for k in FIELDS}
        lead["id"] = uuid.uuid4().hex[:12]
        lead["received"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
        lead["ip"] = ip
        if not lead["name"] or not lead["phone"]:
            self._json(400, {"ok": False, "error": "missing_fields"})
            return

        LEADS.parent.mkdir(parents=True, exist_ok=True)
        with LEADS.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(lead, ensure_ascii=False) + "\n")

        ok, err = send_mail(lead)
        with LEADS.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps({"id": lead["id"], "mailed": ok, "error": err}, ensure_ascii=False) + "\n")
        self._json(200, {"ok": True, "id": lead["id"], "mailed": ok})

    def log_message(self, fmt, *args):
        print("%s - %s" % (self.address_string(), fmt % args), flush=True)


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"ctrlx-form listening on {HOST}:{PORT}", flush=True)
    server.serve_forever()
