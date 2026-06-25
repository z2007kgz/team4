package com.example.warehouseprocurement.ui.fragments

import android.app.AlertDialog
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.fragment.app.activityViewModels
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.warehouseprocurement.R
import com.example.warehouseprocurement.WarehouseApplication
import com.example.warehouseprocurement.data.models.Product
import com.example.warehouseprocurement.databinding.FragmentDashboardBinding
import com.example.warehouseprocurement.databinding.FragmentAddProductBinding
import com.example.warehouseprocurement.databinding.FragmentProductsBinding
import com.example.warehouseprocurement.databinding.FragmentProfileBinding
import com.example.warehouseprocurement.databinding.FragmentPurchaseBinding
import com.example.warehouseprocurement.databinding.FragmentReportsBinding
import com.example.warehouseprocurement.databinding.FragmentSuppliersBinding
import com.example.warehouseprocurement.databinding.FragmentWarehouseOperationsBinding
import com.example.warehouseprocurement.ui.SessionManager
import com.example.warehouseprocurement.ui.adapters.ProductAdapter
import com.example.warehouseprocurement.ui.adapters.StockMovementAdapter
import com.example.warehouseprocurement.ui.adapters.SupplierAdapter
import com.example.warehouseprocurement.ui.viewmodel.AppViewModelFactory
import com.example.warehouseprocurement.ui.viewmodel.DashboardViewModel
import com.example.warehouseprocurement.ui.viewmodel.ProductViewModel
import com.example.warehouseprocurement.ui.viewmodel.PurchaseViewModel
import com.example.warehouseprocurement.ui.viewmodel.StockViewModel
import com.example.warehouseprocurement.ui.viewmodel.SupplierViewModel

class DashboardFragment : Fragment() {
    private var _binding: FragmentDashboardBinding? = null
    private val binding get() = _binding!!
    private val viewModel: DashboardViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }
    private val movementAdapter = StockMovementAdapter()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentDashboardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        binding.recyclerRecent.layoutManager = LinearLayoutManager(requireContext())
        binding.recyclerRecent.adapter = movementAdapter
        binding.buttonWarehouseOps.setOnClickListener {
            parentFragmentManager.beginTransaction()
                .replace(R.id.fragmentContainer, WarehouseOperationsFragment())
                .addToBackStack(null)
                .commit()
        }
        binding.buttonReports.setOnClickListener {
            parentFragmentManager.beginTransaction()
                .replace(R.id.fragmentContainer, ReportsFragment())
                .addToBackStack(null)
                .commit()
        }

        viewModel.totalProducts.observe(viewLifecycleOwner) { count ->
            binding.textTotalProducts.text = getString(R.string.total_products, count ?: 0)
        }
        viewModel.lowStockProducts.observe(viewLifecycleOwner) { low ->
            binding.textLowStock.text = getString(R.string.low_stock_count, low.size)
        }
        viewModel.recentMovements.observe(viewLifecycleOwner) { movementAdapter.submitList(it.take(5)) }
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class ProductsFragment : Fragment() {
    private var _binding: FragmentProductsBinding? = null
    private val binding get() = _binding!!
    private val productViewModel: ProductViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }
    private lateinit var adapter: ProductAdapter

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentProductsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val session = SessionManager(requireContext())
        val admin = session.isAdmin()
        adapter = ProductAdapter(
            onEdit = { showProductDialog(it) },
            onDelete = { productViewModel.delete(it) },
            canManageProducts = admin
        )
        binding.recyclerProducts.layoutManager = LinearLayoutManager(requireContext())
        binding.recyclerProducts.adapter = adapter
        binding.fabAddProduct.visibility = if (admin) View.VISIBLE else View.GONE
        binding.fabAddProduct.setOnClickListener {
            if (!session.isAdmin()) return@setOnClickListener
            parentFragmentManager.beginTransaction()
                .replace(R.id.fragmentContainer, AddProductFragment())
                .addToBackStack(null)
                .commit()
        }

        productViewModel.products.observe(viewLifecycleOwner) { adapter.submitList(it) }
    }

    private fun showProductDialog(product: Product?) {
        if (!SessionManager(requireContext()).isAdmin()) return
        val dialogView = layoutInflater.inflate(R.layout.dialog_product, null)
        val name = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(R.id.inputName)
        val category = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(R.id.inputCategory)
        val quantity = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(R.id.inputQuantity)
        val price = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(R.id.inputPrice)
        val minQuantity = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(R.id.inputMinQuantity)

        if (product != null) {
            name.setText(product.name)
            category.setText(product.category)
            quantity.setText(product.quantity.toString())
            price.setText(product.price.toString())
            minQuantity.setText(product.minQuantity.toString())
        }

        AlertDialog.Builder(requireContext())
            .setTitle(if (product == null) R.string.add_product else R.string.edit_product)
            .setView(dialogView)
            .setPositiveButton(R.string.save) { _, _ ->
                val item = Product(
                    id = product?.id ?: 0,
                    name = name.text.toString().trim(),
                    category = category.text.toString().trim(),
                    quantity = quantity.text.toString().toIntOrNull() ?: 0,
                    price = price.text.toString().toDoubleOrNull() ?: 0.0,
                    minQuantity = minQuantity.text.toString().toIntOrNull() ?: 0
                )
                if (product == null) productViewModel.add(item) else productViewModel.update(item)
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class AddProductFragment : Fragment() {
    private var _binding: FragmentAddProductBinding? = null
    private val binding get() = _binding!!
    private val productViewModel: ProductViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentAddProductBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        if (!SessionManager(requireContext()).isAdmin()) {
            parentFragmentManager.popBackStack()
            return
        }
        binding.buttonSaveProduct.setOnClickListener {
            productViewModel.add(
                Product(
                    name = binding.inputName.text.toString().trim(),
                    category = binding.inputCategory.text.toString().trim(),
                    quantity = binding.inputQuantity.text.toString().toIntOrNull() ?: 0,
                    price = binding.inputPrice.text.toString().toDoubleOrNull() ?: 0.0,
                    minQuantity = binding.inputMinQuantity.text.toString().toIntOrNull() ?: 0
                )
            )
            parentFragmentManager.popBackStack()
        }
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class SuppliersFragment : Fragment() {
    private var _binding: FragmentSuppliersBinding? = null
    private val binding get() = _binding!!
    private val supplierViewModel: SupplierViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }
    private val adapter = SupplierAdapter()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentSuppliersBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        binding.recyclerSuppliers.layoutManager = LinearLayoutManager(requireContext())
        binding.recyclerSuppliers.adapter = adapter
        binding.buttonAddSupplier.setOnClickListener {
            supplierViewModel.addSupplier(
                binding.inputSupplierName.text.toString(),
                binding.inputSupplierPhone.text.toString(),
                binding.inputSupplierEmail.text.toString()
            )
            binding.inputSupplierName.text?.clear()
            binding.inputSupplierPhone.text?.clear()
            binding.inputSupplierEmail.text?.clear()
        }
        supplierViewModel.suppliers.observe(viewLifecycleOwner) { adapter.submitList(it) }
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class PurchaseFragment : Fragment() {
    private var _binding: FragmentPurchaseBinding? = null
    private val binding get() = _binding!!
    private val purchaseViewModel: PurchaseViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }
    private val supplierViewModel: SupplierViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentPurchaseBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        supplierViewModel.suppliers.observe(viewLifecycleOwner) { suppliers ->
            val spinnerAdapter = ArrayAdapter(
                requireContext(),
                android.R.layout.simple_spinner_item,
                suppliers.map { "${it.id}: ${it.name}" }
            ).also { it.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item) }
            binding.spinnerSuppliers.adapter = spinnerAdapter
            binding.buttonCreatePurchase.setOnClickListener {
                if (suppliers.isNotEmpty()) {
                    val supplier = suppliers[binding.spinnerSuppliers.selectedItemPosition]
                    purchaseViewModel.addPurchase(supplier.id, binding.inputPurchaseStatus.text.toString().ifBlank { "Created" })
                    Toast.makeText(requireContext(), R.string.purchase_created, Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class WarehouseOperationsFragment : Fragment() {
    private var _binding: FragmentWarehouseOperationsBinding? = null
    private val binding get() = _binding!!
    private val stockViewModel: StockViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }
    private val productViewModel: ProductViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentWarehouseOperationsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        productViewModel.products.observe(viewLifecycleOwner) { products ->
            val productLabels = products.map { "${it.id}: ${it.name}" }
            val adapter = ArrayAdapter(requireContext(), android.R.layout.simple_spinner_item, productLabels)
            adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
            binding.spinnerProducts.adapter = adapter

            binding.buttonIncome.setOnClickListener {
                moveStock(products, "income")
            }
            binding.buttonOutcome.setOnClickListener {
                moveStock(products, "outcome")
            }
        }
    }

    private fun moveStock(products: List<Product>, type: String) {
        if (products.isEmpty()) return
        val product = products[binding.spinnerProducts.selectedItemPosition]
        val quantity = binding.inputMoveQuantity.text.toString().toIntOrNull() ?: 0
        if (quantity <= 0) return
        stockViewModel.move(product.id, type, quantity)
        binding.inputMoveQuantity.text?.clear()
        Toast.makeText(requireContext(), getString(R.string.stock_operation_done, type), Toast.LENGTH_SHORT).show()
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class ReportsFragment : Fragment() {
    private var _binding: FragmentReportsBinding? = null
    private val binding get() = _binding!!
    private val stockViewModel: StockViewModel by activityViewModels {
        AppViewModelFactory((requireActivity().application as WarehouseApplication).repository)
    }
    private val adapter = StockMovementAdapter()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentReportsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        binding.recyclerReports.layoutManager = LinearLayoutManager(requireContext())
        binding.recyclerReports.adapter = adapter
        stockViewModel.stockMovements.observe(viewLifecycleOwner) { adapter.submitList(it) }
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}

class ProfileFragment : Fragment() {
    private var _binding: FragmentProfileBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val session = SessionManager(requireContext())
        binding.textUserName.text = getString(R.string.welcome_user, session.getUserName())
        binding.textUserRole.text = getString(
            if (session.isAdmin()) R.string.role_admin else R.string.role_user
        )
        binding.buttonLogout.setOnClickListener {
            session.clear()
            requireActivity().finish()
        }
    }

    override fun onDestroyView() {
        _binding = null
        super.onDestroyView()
    }
}
