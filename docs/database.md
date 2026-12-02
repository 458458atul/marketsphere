\# Database ER Diagram



```mermaid

erDiagram

&#x20;   USER ||--o| SELLER : "has profile"

&#x20;   USER ||--o| CART : "has"

&#x20;   USER ||--o{ ORDER : "places"

&#x20;   USER ||--o{ REVIEW : "writes"

&#x20;   

&#x20;   SELLER ||--o{ PRODUCT : "sells"

&#x20;   

&#x20;   PRODUCT ||--o{ PRODUCT\_VARIANT : "has"

&#x20;   PRODUCT ||--o{ REVIEW : "receives"

&#x20;   

&#x20;   PRODUCT\_VARIANT ||--o{ CART\_ITEM : "added to"

&#x20;   PRODUCT\_VARIANT ||--o{ ORDER\_ITEM : "ordered in"

&#x20;   

&#x20;   CART ||--o{ CART\_ITEM : "contains"

&#x20;   

&#x20;   ORDER ||--o{ ORDER\_ITEM : "contains"

