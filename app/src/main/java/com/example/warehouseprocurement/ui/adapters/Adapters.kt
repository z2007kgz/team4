package com.example.warehouseprocurement.ui.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.warehouseprocurement.data.models.Product
import com.example.warehouseprocurement.data.models.StockMovement
import com.example.warehouseprocurement.data.models.Supplier
import com.example.warehouseprocurement.databinding.ItemProductBinding
import com.example.warehouseprocurement.databinding.ItemStockMovementBinding
import com.example.warehouseprocurement.databinding.ItemSupplierBinding
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class ProductAdapter(
    private val onEdit: (Product) -> Unit,
    private val onDelete: (Product) -> Unit,
    private val canManageProducts: Boolean = true
) : RecyclerView.Adapter<ProductAdapter.ProductViewHolder>() {
    private var items: List<Product> = emptyList()

    fun submitList(data: List<Product>) {
        items = data
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ProductViewHolder {
        val binding = ItemProductBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ProductViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ProductViewHolder, position: Int) = holder.bind(items[position])
    override fun getItemCount(): Int = items.size

    inner class ProductViewHolder(private val binding: ItemProductBinding) :
        RecyclerView.ViewHolder(binding.root) {
        fun bind(item: Product) {
            binding.textName.text = item.name
            binding.textDetails.text = "${item.category} | Qty: ${item.quantity} | ${item.price}"
            val actionVisibility = if (canManageProducts) View.VISIBLE else View.GONE
            binding.buttonEdit.visibility = actionVisibility
            binding.buttonDelete.visibility = actionVisibility
            binding.buttonEdit.setOnClickListener { onEdit(item) }
            binding.buttonDelete.setOnClickListener { onDelete(item) }
        }
    }
}

class SupplierAdapter : RecyclerView.Adapter<SupplierAdapter.SupplierViewHolder>() {
    private var items: List<Supplier> = emptyList()

    fun submitList(data: List<Supplier>) {
        items = data
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): SupplierViewHolder {
        val binding = ItemSupplierBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return SupplierViewHolder(binding)
    }

    override fun onBindViewHolder(holder: SupplierViewHolder, position: Int) = holder.bind(items[position])
    override fun getItemCount(): Int = items.size

    inner class SupplierViewHolder(private val binding: ItemSupplierBinding) :
        RecyclerView.ViewHolder(binding.root) {
        fun bind(item: Supplier) {
            binding.textName.text = item.name
            binding.textContact.text = "${item.phone} | ${item.email}"
        }
    }
}

class StockMovementAdapter : RecyclerView.Adapter<StockMovementAdapter.MovementViewHolder>() {
    private var items: List<StockMovement> = emptyList()
    private val formatter = SimpleDateFormat("dd.MM.yyyy HH:mm", Locale.getDefault())

    fun submitList(data: List<StockMovement>) {
        items = data
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MovementViewHolder {
        val binding = ItemStockMovementBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return MovementViewHolder(binding)
    }

    override fun onBindViewHolder(holder: MovementViewHolder, position: Int) = holder.bind(items[position])
    override fun getItemCount(): Int = items.size

    inner class MovementViewHolder(private val binding: ItemStockMovementBinding) :
        RecyclerView.ViewHolder(binding.root) {
        fun bind(item: StockMovement) {
            binding.textType.text = "${item.type.uppercase()} | Qty: ${item.quantity} | Product: ${item.productId}"
            binding.textDate.text = formatter.format(Date(item.date))
        }
    }
}
