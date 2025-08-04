# Getdata - Multi-Tenant System Documentation

## Introduction
Getdata is designed as a multi-tenant system, allowing multiple organizations to use the platform independently while sharing the same core infrastructure. This document provides an overview of the main database structure, as well as key mapping, redirection, and authentication functions.


## API Details
- **API Model**: RESTful API, following standard CRUD principles  
- **Server**: Apache (mod_rewrite enabled)  
- **Language**: PHP 8.x (object-oriented, with support for anonymous classes, attributes, and match expressions)  
- **Database**: MySQL (with support for transactions and foreign key constraints)  
- **Framework**: Laravel 9.19 (MVC pattern, Eloquent ORM)  
- **Auth Library**: Laravel Sanctum 3.0 (token-based authentication for SPA and API)  


## Database Structure: getdata\_main
The `getdata_main` database is the central repository for managing tenant information and authentication. It is designed to handle multiple organizations with isolated data while maintaining a single point of control.

## Database: getdata_main
- **map**  
  - Stores core tenant information, including:  
    - string: email
    - string: project
    - string: dbname
    - enum  : ownership ('native', 'visitor')

## Database: getdata_x (where x = 1 for project1, x = 2 for project2, etc.)
- **users**  
  - Stores user details, including:  
    - string: Project name  
    - string: Project email (unique)  
    - string: Database name  
    - string: Ownership
    - string: Authentication data (password hash)  

### Endpoint: Tenant Redirecting

- **Method**: GET  
- **URL**: `/api/map`  
- **Parameters**:  
  - **email** (string, required) - The email address used to identify the tenant.  

- **Description**:  
  On the login screen, after the user enters and confirms their email, the URL `/api/map` is called when the email input loses focus. 
  This route sends the email to the backend, which checks the **map** table for any records associated with the provided email. If one or more records are found, they will be listed in the 'projects' select box on the login screen.  

- **Note**:  
  The same email address can be associated with multiple mappings in the **map** table. However, only one record will have the **ownership** field set to **"nativo"**, indicating that this is the primary database where the user was originally registered in the system.  

  The **addVisitor** function, which will be described later, creates a record for a user in the **map** table with the **ownership** field set to **"visitor"**, meaning the user was added as a guest to the project.  

### Endpoint: Tenant Authentication

- **Method**: POST  
- **URL**: `/api/login`  

- **Parameters**:  
  - **email** (string, required) - The email address registered in the project database.  
  - **password** (string, required) - The password registered in the project database.  

- **Description**:  
  After the user selects a project, enters the password, and submits the login form, the `/api/login` route is called. 
  This endpoint sends the provided credentials to the backend for authentication.  

- **Note**:  
  The **login** function in the **AuthController**:  
  - Creates a new **User** model instance.  
  - Sets a dynamic connection using the **setConnectionNameDynamic** function from the **User** model, ensuring the correct database is used for the authentication.  
  - Authenticates the user using the Laravel Sanctum features.  
  - Returns the authenticated **User** object back to the frontend, to be used in subsequent requests.  
