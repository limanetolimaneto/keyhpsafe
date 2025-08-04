# Getdata - Multi-Tenant System Documentation

## Introducao

O Getdata foi projetado como um sistema multilocatário, permitindo que diversas organizações utilizem a plataforma de forma independente, compartilhando a mesma infraestrutura central. 
Este documento fornece uma visão geral da estrutura principal do banco de dados, bem como das funções de mapeamento de chaves, redirecionamento e autenticação.


## Database Structure: getdata\_main

O banco de dados `getdata_main` é o repositório central para gerenciar informações e autenticação de usuarios. 
Ele foi projetado para lidar com múltiplas organizações com dados isolados, mantendo um único ponto de controle.


### Main Tables

* **tenants**: Stores information about each tenant, including unique identifiers and configuration settings.
* **users**: Contains user data, linked to their respective tenants.
* **roles**: Defines user roles and permissions for each tenant.
* **sessions**: Manages active user sessions and login states.
* **logs**: Keeps a record of important system events and actions.

### Suggested Table Structure (Example)

**tenants**

* id (INT, PK, AUTO\_INCREMENT)
* name (VARCHAR, UNIQUE)
* domain (VARCHAR, UNIQUE)
* created\_at (DATETIME)
* updated\_at (DATETIME)

**users**

* id (INT, PK, AUTO\_INCREMENT)
* tenant\_id (INT, FK)
* username (VARCHAR, UNIQUE)
* password\_hash (VARCHAR)
* role\_id (INT, FK)
* created\_at (DATETIME)
* updated\_at (DATETIME)

**roles**

* id (INT, PK, AUTO\_INCREMENT)
* name (VARCHAR, UNIQUE)
* description (TEXT)
* created\_at (DATETIME)
* updated\_at (DATETIME)

**sessions**

* id (INT, PK, AUTO\_INCREMENT)
* user\_id (INT, FK)
* token (VARCHAR, UNIQUE)
* created\_at (DATETIME)
* expires\_at (DATETIME)

**logs**

* id (INT, PK, AUTO\_INCREMENT)
* tenant\_id (INT, FK)
* user\_id (INT, FK)
* action (TEXT)
* timestamp (DATETIME)

## Mapping and Redirection Functions

* **Tenant Identification**: Automatically determines the tenant based on the request domain or subdomain.
* **URL Mapping**: Routes requests to the appropriate tenant database or subdirectory.
* **Redirect Logic**: Ensures users are directed to the correct tenant login pages based on the domain.

## Authentication

* **Login Flow**: Validates user credentials, generates session tokens, and stores them in the `sessions` table.
* **Role-Based Access Control (RBAC)**: Uses the `roles` table to determine permissions and access levels.
* **Session Management**: Handles token expiration and user logouts to maintain security.

## Future Expansion

* Improved error handling and logging.
* Two-factor authentication support.
* Advanced analytics and data visualization for tenant admins.

---

This document will be expanded as the system evolves, including detailed function descriptions, code examples, and architecture diagrams.
