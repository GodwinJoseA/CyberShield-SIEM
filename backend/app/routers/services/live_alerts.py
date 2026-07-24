import asyncio
import random

from app.core.connection_manager import manager

async def generate_alerts():

    while True:

        await asyncio.sleep(10)

        alert = {

            "severity": random.randint(3,15),

            "agent":"Windows-11",

            "description":"Live Security Alert",

            "source_ip":"192.168.1.15"

        }

        await manager.broadcast(alert)