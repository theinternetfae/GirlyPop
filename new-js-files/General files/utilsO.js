import { getProductsStorage } from "./productsO.js";
import { getUsers } from "./proxyUsers.js";
import { getCart, setCart, setUser } from "./storageO.js";
// import { getCart, getDark, setCart } from "./storageO.js";
// import { cartCountStorage, cartStorageDisplay, getSavedCartButtonState, saveCartButtonState } from "./storageO.js";


//PRODUCTS
const generalProducts = getProductsStorage();

//CART
let cart = getCart();

const users = getUsers();



//SHUFFLE ARRAY
export function shuffleArray(start, stop, array = generalProducts) {
    const shuffled = array.sort(() => Math.random() - 0.5);
    return shuffled.slice(start, stop);
}





//CONVERT PRICE-CENTS
export function convertPrice(price) {
    return `$${(price / 100).toFixed(2)}`;
}





//GET ORIGINAL USER PROFILE
export function navOrignalUserProfile() {

    const profile = document.querySelectorAll('.profile-user');

    profile.forEach(p => {

        p.addEventListener('click', () => {
    
            localStorage.clear('user');
            window.location.assign('profile.html');    
    
        })

    })

}
navOrignalUserProfile();



//GENERATE PRODUCT CARD 
export function generateProductCard(relevantArray = generalProducts, displayField, user) {
    
    displayField.innerHTML = '';

    if(user) {
        displayField.innerHTML +=`<a href="./upload.html" class="add" >
            <i class="hgi hgi-stroke hgi-rounded hgi-plus"></i>
        </a>`;
    }

    relevantArray.forEach(r => {
      
        const isInCart = cart.some(c => c.id === r.id);

        displayField.classList.remove('none');

        displayField.innerHTML += `<div class="product">
            <img src="${r.image}" alt="${r.name}" data-id="${r.id}">
            <div class="product-info">
                
                <div class="pi-sect-one">
                    <p class="title">${r.name}</p>
                    <p class="sub-title">@${r.vendor} ● ${r.size}</p>
                    <p class="price">${convertPrice(r.priceCents)}</p>
                </div>

                <i class="hgi hgi-stroke hgi-rounded cart-toggle-gen ${isInCart ? "hgi-shopping-basket-done-01 remove-product" : "hgi-shopping-basket-add-01 add-product"}" data-id="${r.id}" 
                style="
                    color: ${isInCart ? "var(--light-pink)" : "black"};
                "></i>
            
            </div>
        </div>`

    })
}





//GENERATE DETAILS PAGE
export function generateDetailPage(productSelected, displayField, relevantArray = generalProducts) {

    const prodIdentity = productSelected.dataset.id;
    const deets = relevantArray.find(r => r.id === prodIdentity); 

    const isInCart = cart.some(c => c.id === deets.id);

    displayField.innerHTML = `<div class="container no-scrollbar">

        <i class="hgi hgi-stroke hgi-rounded hgi-door-open exit"></i>
        
        <div class="detail-cont detail-cont-one">
            
            <div class="img-holder">
                <img src="${deets.image}" alt="${deets.name}">
            </div>
        
            <div class="the-details">
                
                <div class="name">
                    <h3>${deets.name}</h3>            
                    <i class="hgi hgi-stroke hgi-alert-circle" title="${deets.statusMsg ? deets.statusMsg : "Product is in good shape"}" style="
                        color: ${deets.status === "good" ? "green" : "#FFB000"}
                    "></i>
                </div>

                <p class="price-size">
                    ${convertPrice(deets.priceCents)} <span>●</span> <span>${deets.size}</span>
                </p>

                <div class="vendor-info">
                    <button class="view-vendor" data-vendor="${deets.vendorId}">
                        <p>View vendor</p>
                        <i class="hgi hgi-stroke hgi-eye"></i>
                    </button>
                    <p>@${deets.vendor}</p>
                    <button>
                        <p>Chat vendor</p>
                        <i class="hgi hgi-stroke hgi-chat"></i>
                    </button>
                </div>

                <button class="add-to-cart cart-toggle-deets ${isInCart ? "remove-product" : "add-product"}" data-id="${deets.id}" style="
                    color: ${isInCart ? "var(--light-pink)" : "white"};
                    background-color: ${isInCart ? "white" : "var(--light-pink)"};
                    border: ${isInCart ? "white" : "var(--light-pink)"};
                ">
                    <p class="deets-productt-text">${isInCart ? "Remove from Cart" : "Add to Cart"}</p>
                    <i class="hgi hgi-stroke hgi-rounded deets-productt-icon ${isInCart ? "hgi-shopping-basket-done-01" : "hgi-shopping-basket-add-01"}"></i>
                </button>

                <div class="prod-description">
                    <p>Description</p>
                    <p>${deets.desc}</p>
                </div>

            </div>

        </div>
        
        <div class="detail-cont-two">
            <h3>More like this</h3>
            
            <div class="container more-cont no-scrollbar">
            </div>

        </div>
            
    </div>`


    const viewVendor = document.querySelector('.view-vendor');
    viewVendor.addEventListener('click', () => {

        const vendorId = viewVendor.dataset.vendor;
        const vendor = users.find(u => u.id === vendorId);
        console.log("The vendor:", vendor);
        
        setUser(vendor);
        window.location.assign('profile.html');

    })

    //MAKE IT DISPLAY
    displayField.classList.remove('hidden');
    
    generateMoreLikeThis(deets, relevantArray);

    //SET UP EXIT BUTTON
    const exit = document.querySelector('.exit');
    
    exit.addEventListener('click', () => {
        displayField.classList.add('hidden');
    })

}





function generateMoreLikeThis(deets, relevantArray) {

    //SET UP 'MORE LIKE THIS'
    const moreContainer = document.querySelector('.more-cont');            
    
    //Get selected tags and format for unintentional spacing and case mismatch
    const selectedTags = new Set(
        (deets.tags ?? []).map(tag => tag.trim().toLowerCase())
    );
    
    const matchingProducts = relevantArray.filter(product => {
        //Exclude selected product from matching array
        if(product.id === deets.id) return false;

        //return any product with a matching tag
        return product.tags?.some(tag => selectedTags.has(tag.trim().toLowerCase()));
    })

    const finalArray = shuffleArray(0, 4, matchingProducts);
    
    generateProductCard(finalArray, moreContainer);

}




























//CART LOGIC'
function addRemoveFromCart() {
    document.addEventListener("click", (e) => {

        e.stopPropagation();

        const p = e.target.closest('.cart-toggle-gen, .cart-toggle-deets');

        if(!p)return;

        const chosenId = p.dataset.id;
        const chosenProduct = generalProducts.find(g => g.id === chosenId);
        // const isInCart = cart.some(c => c.id === chosenId);
        //NOTE

        if(p.classList.contains('add-product')) {

            addToCart(chosenProduct)

        } else if (p.classList.contains('remove-product')) {

            removeFromCart(chosenId);

        }

        syncCartUI(chosenId);

    })
}
addRemoveFromCart();


function addToCart(product) {
    cart.push(product);
    setCart(cart);
    initializeCartCount(cart);


    const checkoutSect = document.querySelector('.checkout');

    if(checkoutSect) {

        if(cart.length > 0) {

            checkoutSect.classList.add('view');
    
        } 

    }
}

export function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    setCart(cart);
    initializeCartCount(cart);

    const checkoutSect = document.querySelector('.checkout');

    if(checkoutSect) {

        if(cart.length === 0) {
    
            checkoutSect.classList.remove('view');
            
        } 

    }

    return cart;
}


function syncCartUI(id) {
    
    const prod = document.querySelector(`.cart-toggle-gen[data-id="${id}"]`);
    const prodOne = document.querySelector(".cart-toggle-deets");
    const prodText = document.querySelector(".deets-productt-text");
    const prodIcon = document.querySelector(".deets-productt-icon");




    if (!prod) return;

    const isInCart = cart.some(c => c.id === id);

    if(isInCart) {
        
        prod.classList.replace('hgi-shopping-basket-add-01', 'hgi-shopping-basket-done-01');
        prod.classList.replace('add-product', 'remove-product');
        prod.style.color = "var(--light-pink)";

    } else {

        prod.classList.replace('hgi-shopping-basket-done-01', 'hgi-shopping-basket-add-01');
        prod.classList.replace('remove-product', 'add-product');
        prod.style.color = "black";

    }





    if (!prodOne) return;

    if(isInCart) {

        prodOne.classList.replace('add-product', 'remove-product');
        prodOne.style.color = "var(--light-pink)";
        prodOne.style.backgroundColor = "white";
        prodOne.style.border = "white";

        prodText.innerHTML = "Remove from Cart";

        prodIcon.classList.replace('hgi-shopping-basket-add-01', 'hgi-shopping-basket-done-01');

    } else {

        prodOne.classList.replace('remove-product', 'add-product');
        prodOne.style.color = "white";
        prodOne.style.backgroundColor = "var(--light-pink)";
        prodOne.style.border = "var(--light-pink)";

        prodText.innerHTML = "Add to Cart";

        prodIcon.classList.replace('hgi-shopping-basket-done-01', 'hgi-shopping-basket-add-01');

    }

}


function initializeCartCount(relevantCart = cart) {
    const checkoutCount = document.querySelectorAll('.counter');

    checkoutCount.forEach(c => {
        c.innerHTML = relevantCart.length;
    })
}

initializeCartCount();



















//SEARCH BAR LOGIC

export function searchItems(relevantArray = generalProducts, displayField, extra) {

    const searchBar = document.querySelector('.search-bar input');
    
    document.addEventListener('keydown', (e) => {
        if(e.key === 'Enter') {
            
            if(!searchBar.value || searchBar.value === ' ') return;
    
            const displayItemsCount = document.querySelector('.display-items-count');
    
            const searchKeys = searchBar.value.split(' ');
            const formatedSearchKeys = new Set(searchKeys.map(t => t.trim().toLowerCase()));
    
            const matchingProducts = relevantArray.filter(p => {
            
                return p.tags?.some(tag => formatedSearchKeys.has(tag.trim().toLowerCase()));
    
            })
    
            const finalArray = shuffleArray(0, undefined, matchingProducts);
            
            displayItemsCount ? displayItemsCount.innerHTML = `${finalArray.length} pieces` : '';
            
            extra ? extra() : ''; 
            searchBar.value = '';

            if (finalArray.length === 0) {
                displayField.classList.add('none');
                displayField.innerHTML = 'No items match this search...';
            } else {                
                generateProductCard(finalArray, displayField);
            }
            
        }
    })

}



















//CHAT SECTION
export function handleChatSection() {

    const chatBubble = document.querySelector('.chat-bubble');
    const chatBox = document.querySelector('.chat-box');

    chatBubble.addEventListener('click', () => {

        chatBox.classList.toggle('hidden');

    })


    const generalChatBody = document.querySelector('.general-chat-body');
    const individualChat = document.querySelector('.individual-chat');
    const backArrow = document.querySelector('.individual-chat .back-arrow');
    const chatBoxHeader = document.querySelector('.chat-box-header');

    document.addEventListener('click', (e) => {

        const chat = e.target.closest('.chats');

        if (!chat) return;

        generalChatBody.classList.add('hidden');
        individualChat.classList.remove('hidden');

        chatBoxHeader.innerHTML = 'ThatGirlNatalie';


    })

    backArrow.addEventListener('click', () => {

        individualChat.classList.add('hidden');
        generalChatBody.classList.remove('hidden');

        chatBoxHeader.innerHTML = 'Messages';

    })

}



// //GENERAL REUSABLE FUNCTIONS
// export function truncateText(words, count = 12) {

//     if (words.length > count) {
//         return words.substring(0, count) + "...";
//     }

//     return words;

// }








//GENERAL NAVIGATIONS FUNCTIONS
// export function initializeNavBar() {
    
//     //TOGGLING NAVIGATIONS DISPLAY
//     const moves = document.querySelectorAll(".moves");

//     moves.forEach(m => {
//         m.addEventListener("click", () => {
//             moves.forEach((m) => m.classList.remove('bi-filled'));
//             m.classList.add('bi-filled');
//         })
//     })

//     //SMALL SCREENS BURGER MENU
//     const burger = document.querySelector(".burger");
//     const navsSm = document.querySelector(".navs-sm");

//     burger.addEventListener("click", (e) => {
//         e.preventDefault();
//         navsSm.classList.add('show');
    
//         const removeBurger = document.querySelector(".remove-burger");

//         removeBurger.addEventListener("click", (e) => {
//             e.preventDefault();
//             navsSm.classList.remove('show');
//         })
//     })

//     //SEARCH-BOX LOGIC
//     const searchInput = document.querySelector(".search-input");
    
//     const find = document.querySelector(".find");
    
//     function testParams() {
    
//         const query = searchInput.value;
    
//         if(query.length === 0) {
//             return;
//         } else {
//             searchInput.value = '';
    
//             window.location.assign(`home.html?q=${query}`);
    
//         }
    
//     }
    
    
//     find.addEventListener("click", () => {        
        
//         testParams();
    
//     })
    
//     searchInput.addEventListener("keydown", (e) => {
        
//         const what = e.key;
    
//         if (what === "Enter") {
    
//             testParams();
    
//         }
    
//     })


//     //INITIALIZING CART COUNT
//     const inCart = getCart();

//     const cartCount = document.querySelectorAll('.cart-count');
    
//     cartCount.forEach(c => {
//         c.innerHTML = inCart.length;
//     });
    


//     //ALERT 
//     document.addEventListener('click', (e) => {
//         const soon = e.target.closest(".soon");

//         if (!soon) return;
        
//         e.preventDefault();
//         const alert = document.querySelector(".alert-cont");
//         const exit = document.querySelector(".exit-alert");

//         if(alert.classList.contains('out')) {
//             return;
//         } else {
//             if(navsSm.classList.contains('show')){
//                 navsSm.classList.remove('show');
//             }
//             alert.classList.add('out');
//             automaticClear(alert);
//         }

//         exit.addEventListener("click", () => {
//             console.log("Exit clicked");
//             alert.classList.remove('out');
//         })

//     })

// }









// //CLEAR ALERT
// function automaticClear(alert) {

//     if(alert.classList.contains('out')) {
//         const timer = setTimeout(() => {
//             alert.classList.remove('out');
//         }, 5000)
    
//         return () => clearTimeout(timer);
//     }

// }













// //SET THEME
// export function setTheme() {
//     const isOn = getDark();

//     const theBody = document.querySelector('.the-body');

//     isOn && theBody.classList.add('darkmode');
// }



















//CART LOGIC
// export function addToCart(item) {

//     let inCart = getCart();

//     inCart.push(item);
    
//     setCart(inCart);

//     const cartCount = document.querySelectorAll('.cart-count');
    
//     cartCount.forEach(c => {
//         c.innerHTML = inCart.length;
//     })

// }

// export function removeFromCart(itemId) {

//     let inCart = getCart();

//     const cleanedCart = inCart.filter(id => id !== itemId);

//     setCart(cleanedCart);

//     const cartCount = document.querySelectorAll('.cart-count');
      
//     cartCount.forEach(c => {
//         c.innerHTML = cleanedCart.length || 0;
//     })

// }



















