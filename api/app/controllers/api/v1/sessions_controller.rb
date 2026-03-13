module Api
  module V1
    class SessionsController < ApplicationController
      # Login
      def create
        user = User.find_by(email: params[:email])
        if user&.authenticate(params[:password])
          # For a real app, you'd use a JWT or session cookie.
          # For this portfolio app, we'll return the user info to the frontend.
          render json: { user: { id: user.id, email: user.email, address: user.address } }, status: :ok
        else
          render json: { error: "Invalid email or password" }, status: :unauthorized
        end
      end

      # Logout
      def destroy
        # For simplicity with a JSON API and no token store, 
        # the frontend will just clear the user state.
        head :no_content
      end
    end
  end
end
