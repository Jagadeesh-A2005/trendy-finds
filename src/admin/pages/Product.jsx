import { useState } from "react";

export default function Product() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  const submit = async e => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("price", price);

    await fetch("http://localhost:4000/admin/product/add", {
      method: "POST",
      credentials: "include",
      body: formData
    });

    alert("Product added");
  };

  return (
    <div className="admin-page">
      <h1>Add Product</h1>

      <form onSubmit={submit}>
        <input placeholder="Name" onChange={e => setName(e.target.value)} />
        <input placeholder="Price" onChange={e => setPrice(e.target.value)} />
        <button>Add</button>
      </form>
    </div>
  );
}
