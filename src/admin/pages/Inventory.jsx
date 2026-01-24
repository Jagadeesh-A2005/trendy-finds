import { useEffect, useState } from "react";

export default function Inventory() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/products")
      .then(res => res.json())
      .then(setProducts);
  }, []);

  return (
    <div className="admin-page">
      <h1>Inventory</h1>

      <ul>
        {products.map(p => (
          <li key={p.id}>
            {p.name} — Stock available
          </li>
        ))}
      </ul>
    </div>
  );
}
