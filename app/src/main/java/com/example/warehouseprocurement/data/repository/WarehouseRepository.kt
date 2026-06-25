package com.example.warehouseprocurement.data.repository

import androidx.lifecycle.LiveData
import com.example.warehouseprocurement.data.database.AppDatabase
import com.example.warehouseprocurement.data.models.Product
import com.example.warehouseprocurement.data.models.Purchase
import com.example.warehouseprocurement.data.models.StockMovement
import com.example.warehouseprocurement.data.models.Supplier
import com.example.warehouseprocurement.data.models.User
import com.example.warehouseprocurement.data.models.UserRole

class WarehouseRepository(db: AppDatabase) {
    private val userDao = db.userDao()
    private val productDao = db.productDao()
    private val supplierDao = db.supplierDao()
    private val purchaseDao = db.purchaseDao()
    private val stockMovementDao = db.stockMovementDao()

    fun getProducts(): LiveData<List<Product>> = productDao.getAll()
    fun getLowStockProducts(): LiveData<List<Product>> = productDao.getLowStockProducts()
    fun getTotalStockCount(): LiveData<Int?> = productDao.getTotalStockCount()
    fun getSuppliers(): LiveData<List<Supplier>> = supplierDao.getAll()
    fun getPurchases(): LiveData<List<Purchase>> = purchaseDao.getAll()
    fun getStockMovements(): LiveData<List<StockMovement>> = stockMovementDao.getAll()

    suspend fun registerUser(user: User): Long = userDao.insert(user)
    suspend fun login(email: String, password: String): User? = userDao.login(email, password)
    suspend fun userExists(email: String): Boolean = userDao.findByEmail(email) != null

    suspend fun ensureDefaultAdmin() {
        if (userDao.countByRole(UserRole.ADMIN) == 0) {
            userDao.insert(
                User(
                    name = "Administrator",
                    email = "admin@warehouse.local",
                    password = "admin123",
                    role = UserRole.ADMIN
                )
            )
        }
    }

    suspend fun addProduct(product: Product): Long = productDao.insert(product)
    suspend fun updateProduct(product: Product) = productDao.update(product)
    suspend fun deleteProduct(product: Product) = productDao.delete(product)
    suspend fun getProductById(id: Int): Product? = productDao.getById(id)

    suspend fun addSupplier(supplier: Supplier): Long = supplierDao.insert(supplier)
    suspend fun addPurchase(purchase: Purchase): Long = purchaseDao.insert(purchase)

    suspend fun addStockMovement(movement: StockMovement): Long {
        val product = productDao.getById(movement.productId) ?: return -1
        val newQuantity = if (movement.type == "income") {
            product.quantity + movement.quantity
        } else {
            (product.quantity - movement.quantity).coerceAtLeast(0)
        }
        productDao.update(product.copy(quantity = newQuantity))
        return stockMovementDao.insert(movement)
    }
}
