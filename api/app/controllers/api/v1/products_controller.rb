module Api
  module V1
    class ProductsController < ApplicationController
      def index
        products = Product.includes(:categories).all

        # Text search
        if params[:q].present?
          query = "%#{params[:q]}%"
          products = products.where("products.name ILIKE ? OR products.description ILIKE ?", query, query)
        end

        # Category filtering
        if params[:category_id].present?
          products = products.joins(:categories).where(categories: { id: params[:category_id] }).distinct
        end

        # Price range filtering
        if params[:min_price].present?
          products = products.where("products.price >= ?", params[:min_price])
        end

        if params[:max_price].present?
          products = products.where("products.price <= ?", params[:max_price])
        end

        # In stock filtering
        if params[:in_stock] == "true"
          products = products.where("products.stock_count > 0")
        end

        # Sorting
        sort_by = params[:sort_by] || "name"
        order = params[:order] || "asc"
        
        # Validating sort column and direction
        allowed_sort_columns = %w[name price stock_count]
        allowed_order = %w[asc desc]
        
        sort_by = "name" unless allowed_sort_columns.include?(sort_by)
        order = "asc" unless allowed_order.include?(order)

        products = products.order("products.#{sort_by} #{order}")

        render json: products, include: :categories
      end

      def show
        product = Product.find(params[:id])
        render json: product, include: :categories
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Product not found" }, status: :not_found
      end
    end
  end
end
