# Warehouse Procurement Android App

Mobile Android application for procurement process support and warehouse stock accounting.

## Stack

- Kotlin
- MVVM architecture
- Android Jetpack (ViewModel, LiveData, Fragments)
- Room Database
- RecyclerView
- Material Design 3

## Project Structure

- `ui/activities` - `LoginActivity`, `RegistrationActivity`, `MainActivity`
- `ui/fragments` - Dashboard, Products, Add Product, Suppliers, Purchase, Warehouse Operations, Reports, Profile
- `ui/viewmodel` - feature ViewModels + factory
- `data/repository` - `WarehouseRepository`
- `data/database` - `AppDatabase`
- `data/dao` - DAO interfaces
- `data/models` - Room entities

## Implemented Features

1. User registration
2. User login
3. Product list
4. Add product
5. Edit product
6. Delete product
7. Stock income operations
8. Stock outcome operations
9. Supplier management
10. Purchase request creation
11. Warehouse operations history
12. Stock balance viewing in product list and dashboard

## Roles

- **Administrator** — full access: products (CRUD), suppliers, purchase requests, warehouse operations, reports, dashboard, profile.
- **User** — registration always creates a user with role `user`. Users can view products (read-only), use warehouse operations and reports, dashboard and profile. They do not see **Suppliers** and **Purchase** in the bottom navigation and cannot add, edit or delete products.

A default admin account is created on first launch if no admin exists in the database:

- Email: `admin@warehouse.local`
- Password: `admin123`

You cannot register a new account with this email (it is reserved).

## Open in Android Studio

1. Open folder `c:/team4`
2. Let Gradle sync the project
3. Run the app on an emulator or Android device
