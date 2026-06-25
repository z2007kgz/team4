package com.example.warehouseprocurement.data.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.example.warehouseprocurement.data.dao.ProductDao
import com.example.warehouseprocurement.data.dao.PurchaseDao
import com.example.warehouseprocurement.data.dao.StockMovementDao
import com.example.warehouseprocurement.data.dao.SupplierDao
import com.example.warehouseprocurement.data.dao.UserDao
import com.example.warehouseprocurement.data.models.Product
import com.example.warehouseprocurement.data.models.Purchase
import com.example.warehouseprocurement.data.models.StockMovement
import com.example.warehouseprocurement.data.models.Supplier
import com.example.warehouseprocurement.data.models.User

@Database(
    entities = [User::class, Product::class, Supplier::class, Purchase::class, StockMovement::class],
    version = 2,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun userDao(): UserDao
    abstract fun productDao(): ProductDao
    abstract fun supplierDao(): SupplierDao
    abstract fun purchaseDao(): PurchaseDao
    abstract fun stockMovementDao(): StockMovementDao

    companion object {
        private val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL(
                    "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'"
                )
            }
        }

        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "warehouse_db"
                )
                    .addMigrations(MIGRATION_1_2)
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
