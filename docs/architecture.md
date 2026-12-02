\# MarketSphere Architecture



```mermaid

graph TD

&#x20;   Client\[Next.js Frontend UI] -->|HTTP/REST| API\[Express.js Backend API]

&#x20;   API -->|Prisma ORM| DB\[(PostgreSQL Database)]

&#x20;   API -->|Cache/Jobs| Redis\[(Redis Cache)]

&#x20;   

&#x20;   subgraph Docker Environment

&#x20;       Client

&#x20;       API

&#x20;       DB

&#x20;       Redis

&#x20;   end

