# Collecting all agent logs

CyberShield's original `/alerts` endpoint intentionally reads only
`wazuh-alerts-*`; these documents are events that matched a Wazuh rule.
The new `/logs/` endpoint reads `wazuh-archives-*`, which contains all events
received from enrolled agents.

## Enable full-event archives on the Wazuh manager

In `/var/ossec/etc/ossec.conf`, inside `<ossec_config>`, ensure this setting
is enabled:

```xml
<logall_json>yes</logall_json>
```

Then enable the archives module in `/etc/filebeat/filebeat.yml`:

```yaml
filebeat.modules:
  - module: wazuh
    alerts:
      enabled: true
    archives:
      enabled: true
```

Restart the manager and Filebeat:

```bash
sudo systemctl restart wazuh-manager filebeat
sudo filebeat test output
```

## Windows agent collection

The Windows Security channel includes failed sign-ins (Event ID 4625). Keep
this block in the agent `ossec.conf` if it is absent:

```xml
<localfile>
  <location>Security</location>
  <log_format>eventchannel</log_format>
</localfile>
```

Restart the agent after changing configuration: `Restart-Service wazuh`.

## Verify the path

1. On the manager: `sudo tail -f /var/ossec/logs/archives/archives.json`
2. In the indexer: query `wazuh-archives-*`.
3. In CyberShield: request `GET /logs/?agent=godwin`.

The API supports `agent`, `event_id`, `search`, and `limit` filters. For
example, use `/logs/?agent=godwin&event_id=4625` to view failed Windows logons.
