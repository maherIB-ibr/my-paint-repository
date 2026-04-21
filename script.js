// app.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, updateDoc, deleteDoc, doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import {
  getAuth, signInWithEmailAndPassword, signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 🔴 ضع بياناتك هنا
const firebaseConfig = {
  apiKey: "XXXX",
  authDomain: "XXXX",
  projectId: "XXXX"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ===== LOGIN =====
window.login = async function () {
    let email = email.value;
    let pass = password.value;

    await signInWithEmailAndPassword(auth, email, pass);

    loginPage.classList.remove("active");
    appDiv.classList.add("active");

    loadProducts();
}

// ===== PRODUCTS =====
window.addProduct = async function () {
    await addDoc(collection(db, "products"), {
        name: pName.value,
        price: Number(pPrice.value),
        qty: Number(pQty.value),
        supplier: pSupplier.value
    });

    loadProducts();
};

async function loadProducts() {
    let snap = await getDocs(collection(db, "products"));

    productTable.innerHTML = "";
    productSelect.innerHTML = "";

    snap.forEach(docu => {
        let p = docu.data();

        productTable.innerHTML += `
        <tr>
            <td>${p.name}</td>
            <td>${p.price}</td>
            <td>${p.qty}</td>
            <td>${p.supplier}</td>
            <td>
                <button onclick="deleteProduct('${docu.id}')">حذف</button>
            </td>
        </tr>`;

        productSelect.innerHTML += `<option value="${docu.id}|${p.price}|${p.name}">${p.name}</option>`;
    });
}

window.deleteProduct = async function(id){
    await deleteDoc(doc(db, "products", id));
    loadProducts();
}

// ===== INVOICE =====
let invoice = [];

window.addToInvoice = function () {
    let [id, price, name] = productSelect.value.split("|");
    let qtyVal = Number(qty.value);

    invoice.push({ id, name, price: Number(price), qty: qtyVal });

    renderInvoice();
};

function renderInvoice() {
    let total = 0;
    invoiceTable.innerHTML = "";

    invoice.forEach(i => {
        let t = i.price * i.qty;
        total += t;

        invoiceTable.innerHTML += `
        <tr>
            <td>${i.name}</td>
            <td>${i.qty}</td>
            <td>${t}</td>
        </tr>`;
    });

    document.getElementById("total").innerText = "الإجمالي: " + total;
}

window.saveInvoice = async function () {

    let total = invoice.reduce((a,b)=> a + b.price*b.qty,0);

    await addDoc(collection(db, "sales"), {
        items: invoice,
        total: total,
        date: new Date().toISOString()
    });

    alert("تم الحفظ");
    invoice = [];
    renderInvoice();
};

// ===== CASH =====
window.setOpening = async function(){
    await addDoc(collection(db, "cash"), {
        opening: Number(opening.value),
        date: new Date().toISOString()
    });
};

// ===== FILTER =====
window.filterProducts = function () {
    let val = search.value.toLowerCase();

    [...productTable.rows].forEach(r => {
        r.style.display = r.innerText.toLowerCase().includes(val) ? "" : "none";
    });
};

// ===== NAV =====
window.showPage = function(id){
    document.querySelectorAll(".section").forEach(s=>s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
};

window.logout = function(){
    signOut(auth);
    location.reload();
};