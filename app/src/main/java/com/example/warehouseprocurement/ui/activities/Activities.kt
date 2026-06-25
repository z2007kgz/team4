package com.example.warehouseprocurement.ui.activities

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import com.example.warehouseprocurement.WarehouseApplication
import com.example.warehouseprocurement.R
import com.example.warehouseprocurement.databinding.ActivityLoginBinding
import com.example.warehouseprocurement.databinding.ActivityMainBinding
import com.example.warehouseprocurement.databinding.ActivityRegistrationBinding
import com.example.warehouseprocurement.ui.SessionManager
import com.example.warehouseprocurement.ui.fragments.DashboardFragment
import com.example.warehouseprocurement.ui.fragments.ProductsFragment
import com.example.warehouseprocurement.ui.fragments.ProfileFragment
import com.example.warehouseprocurement.ui.fragments.PurchaseFragment
import com.example.warehouseprocurement.ui.fragments.SuppliersFragment
import com.example.warehouseprocurement.ui.viewmodel.AppViewModelFactory
import com.example.warehouseprocurement.ui.viewmodel.AuthViewModel

class LoginActivity : AppCompatActivity() {
    private lateinit var binding: ActivityLoginBinding
    private lateinit var sessionManager: SessionManager
    private val viewModel: AuthViewModel by viewModels {
        AppViewModelFactory((application as WarehouseApplication).repository)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)
        sessionManager = SessionManager(this)

        if (sessionManager.isLoggedIn()) {
            startActivity(Intent(this, MainActivity::class.java))
            finish()
        }

        binding.buttonLogin.setOnClickListener {
            viewModel.login(
                binding.inputEmail.text.toString().trim(),
                binding.inputPassword.text.toString().trim()
            )
        }
        binding.buttonToRegister.setOnClickListener {
            startActivity(Intent(this, RegistrationActivity::class.java))
        }

        viewModel.authResult.observe(this) { result ->
            result.onSuccess { user ->
                sessionManager.saveUser(user.id, user.name, user.role)
                startActivity(Intent(this, MainActivity::class.java))
                finish()
            }.onFailure {
                Toast.makeText(this, it.message ?: "Login error", Toast.LENGTH_SHORT).show()
            }
        }
    }
}

class RegistrationActivity : AppCompatActivity() {
    private lateinit var binding: ActivityRegistrationBinding
    private val viewModel: AuthViewModel by viewModels {
        AppViewModelFactory((application as WarehouseApplication).repository)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityRegistrationBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.buttonRegister.setOnClickListener {
            viewModel.register(
                binding.inputName.text.toString().trim(),
                binding.inputEmail.text.toString().trim(),
                binding.inputPassword.text.toString().trim()
            )
        }

        viewModel.authResult.observe(this) { result ->
            result.onSuccess {
                Toast.makeText(this, getString(R.string.register_success), Toast.LENGTH_SHORT).show()
                finish()
            }.onFailure {
                Toast.makeText(this, it.message ?: "Registration error", Toast.LENGTH_SHORT).show()
            }
        }
    }
}

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val session = SessionManager(this)
        val menu = binding.bottomNavigation.menu
        menu.findItem(R.id.nav_suppliers).isVisible = session.isAdmin()
        menu.findItem(R.id.nav_purchase).isVisible = session.isAdmin()

        if (savedInstanceState == null) {
            openFragment(DashboardFragment())
        }

        binding.bottomNavigation.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_dashboard -> openFragment(DashboardFragment())
                R.id.nav_products -> openFragment(ProductsFragment())
                R.id.nav_suppliers -> openFragment(SuppliersFragment())
                R.id.nav_purchase -> openFragment(PurchaseFragment())
                R.id.nav_profile -> openFragment(ProfileFragment())
            }
            true
        }
    }

    private fun openFragment(fragment: Fragment) {
        supportFragmentManager.beginTransaction()
            .replace(R.id.fragmentContainer, fragment)
            .commit()
    }
}
