const HomePage = () => {
  return (
    <>
      <section>
        {/* 1. Hero Section
        # Showing 3 main/core dishes
        # Beautiful auto scrolling slider animation
        # {Left: {Product Name, Product Description, Buy Button}, Right:{Product Image}}
        */}
      </section>

      <section>
        {/* 2. Popular Dishes
        # Showing Top 6 most popular dishes
        # Beautiful cards organized
        # {sectionTag: "FoodRest Favorites", sectionHeading: "Popular Dishes", card:{Dish Image, Dish Name, Dish Price, Order Now Button}, onCardHover:{"View dish in a dedicated separate page icon", "Add dish to favorites icon"}}
         */}
      </section>

      <section>
        {/* 3. FoodRest Menu
        # Showing all dishes as per menu
        # Beautiful organized cards
        # {sectionTag: "FoodRest Menu", sectionHeading: "Today Specials", card:{"An icon to add the product into favorites", Product/Dish Image, Product Tag, Product Name, Pricing: {{Size Name, Size Price} or {Product Type, Type Price}}}, Order Now Button, FoodRest message (if exists)}
         */}
      </section>

      <section>
        {/* 4. About Us
        # Showing our specializations & features
        # {sectionTag: "About Us", sectionHeading:"Why Choose Us?", {Left: An animated FoodRest GIF, Right:{Heading, About & Description, Features as a list, Explore Menu Button}}}
         */}
      </section>

      <section>
        {/* 5. Customer Reviews
        # Showing reviews from various satisfied customers
        # {sectionTag: "Customer Reviews", sectionHeading:"What Others Say?", slider: {cards:  {Top: {Customer Logo, Customer Name}, Bottom: Customer's Saying}}
         */}
      </section>

      <section>
        {/* 6. Order/Contact Form
        # Showing a form 
        # {Inputs: {Name, Phone Number, Order: {comma separated names of products}, additionalItems: {comma separated names of additional products}, Quantity: {Individual, 2 People, 3 People, ...}, Date: {Time & Date on which to deliver order}, Address, Message}, Submit Form Button}
        */}
      </section>
    </>
  );
};

export default HomePage;
