package com.example.warehouseprocurement

import android.app.Application
import com.example.warehouseprocurement.data.database.AppDatabase
import com.example.warehouseprocurement.data.repository.WarehouseRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class WarehouseApplication : Application() {
    lateinit var repository: WarehouseRepository
        private set

    private val applicationScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun onCreate() {
        super.onCreate()
        val db = AppDatabase.getInstance(this)
        repository = WarehouseRepository(db)
        applicationScope.launch {
            repository.ensureDefaultAdmin()
        }
    }
}
