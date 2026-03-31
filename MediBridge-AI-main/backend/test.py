import asyncio
from freeGPT import Client
async def main():
    print(await Client.create_completion('gpt3', 'Hello!'))
asyncio.run(main())
