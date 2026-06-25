package com.example.warehouseprocurement.ui.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.warehouseprocurement.data.models.Product
import com.example.warehouseprocurement.data.models.Purchase
import com.example.warehouseprocurement.data.models.StockMovement
import com.example.warehouseprocurement.data.models.Supplier
import com.example.warehouseprocurement.data.models.User
import com.example.warehouseprocurement.data.models.UserRole
import com.example.warehouseprocurement.data.repository.WarehouseRepository
import kotlinx.coroutines.launch

class AppViewModelFactory(
    private val repository: WarehouseRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return when {
            modelClass.isAssignableFrom(AuthViewModel::class.java) -> AuthViewModel(repository) as T
            modelClass.isAssignableFrom(ProductViewModel::class.java) -> ProductViewModel(repository) as T
            modelClass.isAssignableFrom(SupplierViewModel::class.java) -> SupplierViewModel(repository) as T
            modelClass.isAssignableFrom(PurchaseViewModel::class.java) -> PurchaseViewModel(repository) as T
            modelClass.isAssignableFrom(StockViewModel::class.java) -> StockViewModel(repository) as T
            modelClass.isAssignableFrom(DashboardViewModel::class.java) -> DashboardViewModel(repository) as T
            else -> throw IllegalArgumentException("Unknown ViewModel class: ${modelClass.name}")
        }
    }
}

class AuthViewModel(private val repository: WarehouseRepository) : ViewModel() {
    private val _authResult = MutableLiveData<Result<User>>()
    val authResult: LiveData<Result<User>> = _authResult

    fun register(name: String, email: String, password: String) {
        viewModelScope.launch {
            if (email.equals(ADMIN_EMAIL_RESERVED, ignoreCase = true)) {
                _authResult.value = Result.failure(IllegalArgumentException("This email is reserved"))
                return@launch
            }
            if (repository.userExists(email)) {
                _authResult.value = Result.failure(IllegalArgumentException("User already exists"))
                return@launch
            }
            val user = User(name = name, email = email, password = password, role = UserRole.USER)
            val id = repository.registerUser(user)
            _authResult.value = Result.success(user.copy(id = id.toInt()))
        }
    }

    companion object {
        private const val ADMIN_EMAIL_RESERVED = "admin@warehouse.local"
    }

    fun login(email: String, password: String) {
        viewModelScope.launch {
            val user = repository.login(email, password)
            if (user != null) {
                _authResult.value = Result.success(user)
            } else {
                _authResult.value = Result.failure(IllegalArgumentException("Invalid credentials"))
            }
        }
    }
}

class ProductViewModel(private val repository: WarehouseRepository) : ViewModel() {
    val products = repository.getProducts()
    val totalStock = repository.getTotalStockCount()

    fun add(product: Product) = viewModelScope.launch { repository.addProduct(product) }
    fun update(product: Product) = viewModelScope.launch { repository.updateProduct(product) }
    fun delete(product: Product) = viewModelScope.launch { repository.deleteProduct(product) }
}

class SupplierViewModel(private val repository: WarehouseRepository) : ViewModel() {
    val suppliers = repository.getSuppliers()
    fun addSupplier(name: String, phone: String, email: String) = viewModelScope.launch {
        repository.addSupplier(Supplier(name = name, phone = phone, email = email))
    }
}

class PurchaseViewModel(private val repository: WarehouseRepository) : ViewModel() {
    val purchases: LiveData<List<Purchase>> = repository.getPurchases()
    fun addPurchase(supplierId: Int, status: String) = viewModelScope.launch {
        repository.addPurchase(Purchase(supplierId = supplierId, date = System.currentTimeMillis(), status = status))
    }
}

class StockViewModel(private val repository: WarehouseRepository) : ViewModel() {
    val stockMovements: LiveData<List<StockMovement>> = repository.getStockMovements()

    fun move(productId: Int, type: String, quantity: Int) = viewModelScope.launch {
        repository.addStockMovement(
            StockMovement(
                productId = productId,
                type = type,
                quantity = quantity,
                date = System.currentTimeMillis()
            )
        )
    }
}

class DashboardViewModel(repository: WarehouseRepository) : ViewModel() {
    val totalProducts = repository.getTotalStockCount()
    val lowStockProducts = repository.getLowStockProducts()
    val recentMovements = repository.getStockMovements()
}
