Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :products, only: [:index, :show]
      resources :categories, only: [:index]
      resources :users, only: [:create, :show]
      post "login", to: "sessions#create"
      delete "logout", to: "sessions#destroy"
    end
  end

  # Health check
  get "up" => "rails/health#show", as: :rails_health_check
end
