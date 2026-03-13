# Realistic Product Seeding
ProductCategory.destroy_all
Product.destroy_all
Category.destroy_all

puts "Creating realistic categories..."
categories = {
  audio: Category.create!(name: "Audio & Headphones"),
  computing: Category.create!(name: "Computing & Laptops"),
  photography: Category.create!(name: "Cameras & Photo"),
  mobile: Category.create!(name: "Mobile & Wearables"),
  home: Category.create!(name: "Smart Home & Office")
}

products_data = [
  # Audio
  { name: "Sony WH-1000XM5", desc: "Industry-leading noise canceling overhead headphones with exceptional sound quality and 30-hour battery life.", price: 398.00, cat: :audio, img: "https://images.unsplash.com/photo-1648447226627-737521467c07?auto=format&fit=crop&q=80&w=400" },
  { name: "Bose QuietComfort Ultra", desc: "World-class noise cancellation, quieter than ever before. Breakthrough spatialized audio for more immersive listening.", price: 429.00, cat: :audio, img: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&q=80&w=400" },
  { name: "AirPods Pro (2nd Gen)", desc: "Features up to 2x more Active Noise Cancellation, plus Adaptive Transparency and Personalized Spatial Audio.", price: 249.00, cat: :audio, img: "https://images.unsplash.com/photo-1588423770574-91993ca06f17?auto=format&fit=crop&q=80&w=400" },
  
  # Computing
  { name: "MacBook Air M2", desc: "Strikingly thin and fast so you can work, play, or create anywhere. 13.6-inch Liquid Retina display.", price: 1099.00, cat: :computing, img: "https://images.unsplash.com/photo-1611186871348-b1ec696e5237?auto=format&fit=crop&q=80&w=400" },
  { name: "Dell XPS 13 Laptop", desc: "Our most powerful 13-inch laptop in its class, machined from aluminum and carbon fiber for durability and lightweight design.", price: 999.00, cat: :computing, img: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=400" },
  { name: "Logitech MX Master 3S", desc: "An iconic mouse remastered. Use MX Master 3S wireless mouse to work anywhere—even on glass—with the upgraded 8K DPI sensor.", price: 99.00, cat: :computing, img: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=400" },
  
  # Photography
  { name: "Fujifilm X-T5 Mirrorless", desc: "A portable and powerful multimedia mirrorless camera featuring a newly developed 40.2MP BSI sensor.", price: 1699.00, cat: :photography, img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=400" },
  { name: "Sony Alpha a7 IV", desc: "An ideal all-rounder, the Sony Alpha a7 IV goes beyond basic, working double duty with strong stills and video performance.", price: 2499.00, cat: :photography, img: "https://images.unsplash.com/photo-1516724562728-afc824a36e84?auto=format&fit=crop&q=80&w=400" },
  { name: "DJI Mini 4 Pro Drone", desc: "A mini-sized, mega-capable camera drone. It's safe, compliant, and perfect for creators on the go.", price: 759.00, cat: :photography, img: "https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&q=80&w=400" },

  # Mobile
  { name: "iPhone 15 Pro", desc: "Forged in titanium and featuring the groundbreaking A17 Pro chip, a customizable Action button, and a more versatile Pro camera system.", price: 999.00, cat: :mobile, img: "https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=400" },
  { name: "Google Pixel 8 Pro", desc: "The all-pro phone engineered by Google. It's sleek, sophisticated, and the most powerful Pixel yet.", price: 999.00, cat: :mobile, img: "https://images.unsplash.com/photo-1696429117066-99099909069c?auto=format&fit=crop&q=80&w=400" },
  { name: "Apple Watch Ultra 2", desc: "The most rugged and capable Apple Watch. Designed for outdoor adventures and supercharged workouts.", price: 799.00, cat: :mobile, img: "https://images.unsplash.com/photo-1434493907317-a46b5bc78a92?auto=format&fit=crop&q=80&w=400" },

  # Home
  { name: "Philips Hue Smart Bulb Kit", desc: "Personal wireless lighting. Control your lights from your smartphone or tablet and create the right ambiance for any moment.", price: 199.00, cat: :home, img: "https://images.unsplash.com/photo-1550524514-963ef0819032?auto=format&fit=crop&q=80&w=400" },
  { name: "Keychron Q1 Keyboard", desc: "A fully customizable mechanical keyboard with QMK/VIA support and a solid aluminum body for a premium typing experience.", price: 169.00, cat: :home, img: "https://images.unsplash.com/photo-1618384881928-24cc8289d781?auto=format&fit=crop&q=80&w=400" }
]

puts "Creating products..."
products_data.each do |data|
  p = Product.create!(
    name: data[:name],
    description: data[:desc],
    price: data[:price],
    stock_count: rand(2..20),
    image_url: data[:img]
  )
  p.categories << categories[data[:cat]]
end

# Add some generic Faker products to fill up the list if needed, but with better names
30.times do
  cat_key = categories.keys.sample
  p = Product.create!(
    name: "#{Faker::Commerce.product_name} Pro",
    description: Faker::Lorem.paragraph(sentence_count: 2),
    price: Faker::Commerce.price(range: 20.0..800.0),
    stock_count: rand(0..15),
    image_url: "https://images.unsplash.com/photo-1526738549149-8e07eca2c1cf?auto=format&fit=crop&q=80&w=400"
  )
  p.categories << categories[cat_key]
end

puts "Seed complete! Created #{Category.count} categories and #{Product.count} products."
