package com.example.warehouseprocurement.ui

import android.content.Context
import com.example.warehouseprocurement.data.models.UserRole

class SessionManager(context: Context) {
    private val prefs = context.getSharedPreferences("session", Context.MODE_PRIVATE)

    fun saveUser(userId: Int, userName: String, role: String) {
        prefs.edit()
            .putInt("user_id", userId)
            .putString("user_name", userName)
            .putString("user_role", role)
            .apply()
    }

    fun clear() {
        prefs.edit().clear().apply()
    }

    fun isLoggedIn(): Boolean = prefs.getInt("user_id", -1) > 0
    fun getUserName(): String = prefs.getString("user_name", "User") ?: "User"

    fun getRole(): String = prefs.getString("user_role", UserRole.USER) ?: UserRole.USER

    fun isAdmin(): Boolean = getRole() == UserRole.ADMIN
}
