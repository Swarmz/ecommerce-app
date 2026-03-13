module Api
  module V1
    class UsersController < ApplicationController
      # Registration
      def create
        user = User.new(user_params)
        if user.save
          render json: { user: { id: user.id, email: user.email, address: user.address } }, status: :created
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # For fetching the current user info later
      def show
        user = User.find(params[:id])
        render json: { user: { id: user.id, email: user.email, address: user.address } }
      rescue ActiveRecord::RecordNotFound
        render json: { error: "User not found" }, status: :not_found
      end

      private

      def user_params
        params.require(:user).permit(:email, :password, :password_confirmation, :address)
      end
    end
  end
end
