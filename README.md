# FoodRest

`Local Restaurant Web Application`

## Routes

> ### Auth
>
>- /auth/signup (POST)
>- /auth/signin (POST)
>- /auth/signout (POST)
>- /auth/refresh (POST)
>
> ### Products
>
>- /products/ (GET)
>- /products/:id (GET)
>- /products/ (POST)
>- /products/:id (PUT)
>- /products/:id (DELETE)
>
> ### Admin
>
>- /admin/dashboard (GET)
>- /admin/analytics (GET)
>- /admin/inventory/movements (GET)
>- /admin/inventory/:productId/adjust (GET)
>- /admin/customers (GET)
>- /admin/customers/:id (GET)
>- /admin/customers/:id/status (GET)

## Installation Guide

- [Backend](./backend/README.md)
- [Frontend](./frontend/README.md)

## Important

- The product update function assumes we'll fix the backend controller to read its ID from req.params.id. The current controller incorrectly expects productId in the request body. We'll address that before product editing is implemented.
