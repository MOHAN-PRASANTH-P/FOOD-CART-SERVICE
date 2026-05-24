import React, { useEffect, useState, useContext } from "react";
import "./ViewCart.css";
import { cartContext } from "../App";
import orderSound from "../assets/order-received.mp3";

const API_URL = "http://localhost:5000";

export const ViewCart = () => {
  const { cart, setCart } = useContext(cartContext);

  const [total, setTotal] = useState(0);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [tableNumber, setTableNumber] = useState("");

  // Calculate Total
  useEffect(() => {
    const cartTotal = cart.reduce(
      (sum, item) => sum + item.amt * item.qty,
      0
    );

    setTotal(cartTotal);
  }, [cart]);

  // Remove Product
  const removeProduct = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // Order Function
  const orderNow = async () => {
    if (!tableNumber.trim()) {
      alert("Please enter your Table Number!");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    // STORE DATA BEFORE CLEARING CART
    const orderItems = cart.map((item) => ({
      productId: item.id,
      name: item.name,
      price: item.amt,
      quantity: item.qty,
      image: item.pic,
    }));

    const orderTotal = total;

    // SHOW CONFIRMATION SCREEN IMMEDIATELY
    setOrderConfirmed(true);

    // PLAY AUDIO
    const audio = new Audio(orderSound);

    audio.volume = 1;

    audio.play().catch((err) => {
      console.log("Audio Error:", err);
    });

    try {
      // SEND ORDER TO BACKEND
      const response = await fetch(`${API_URL}/api/order/create`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          tableNumber,
          items: orderItems,
          total: orderTotal,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to place order");
      }

      // CLEAR CART AFTER SUCCESS
      setCart([]);

    } catch (error) {
      console.log("Backend Error:", error);

      alert("Failed to send order to kitchen!");
    }

    // OPTIONAL AUTO CLOSE AFTER 5 SECONDS
    setTimeout(() => {
      setOrderConfirmed(false);
    }, 5000);
  };

  // FULL SCREEN CONFIRMATION
  if (orderConfirmed) {
    return (
      <div className="order-confirmed-screen">
        <h1>✅ Order Confirmed</h1>

        <p className="confirmation-text">
          From our kitchen to your heart 🍗
        </p>

        <p className="confirmation-subtext">
          Your delicious food is being prepared...
        </p>
      </div>
    );
  }

  return (
    <div className="view-cart-page">
      <h1>🛒 Your Cart</h1>

      {/* TABLE NUMBER */}
      {cart.length > 0 && (
        <div className="table-number-container">
          <label>
            <h4>Table Number (Look at corner of your table)</h4>

            <input
              type="text"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="eg. T01"
            />
          </label>
        </div>
      )}

      {/* EMPTY CART */}
      {cart.length === 0 ? (
        <h3 className="empty-cart-text">
          Your cart is empty
          <br />
          <br />
          “A silent cart, a loud craving 🛒”
        </h3>
      ) : (
        <>
          {/* CART ITEMS */}
          {cart.map((product) => (
            <div className="cart-item" key={product.id}>
              <div>
                <h3>{product.name}</h3>

                <p>
                  ₹{product.amt} × {product.qty} = ₹
                  {product.amt * product.qty}
                </p>
              </div>

              <button onClick={() => removeProduct(product.id)}>
                Remove
              </button>
            </div>
          ))}

          {/* TOTAL */}
          <h2>Total: ₹{total}</h2>

          {/* ORDER BUTTON */}
          <button className="order-btn" onClick={orderNow}>
            Order Now
          </button>
        </>
      )}
    </div>
  );
};