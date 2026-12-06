const products = [
  {
    name: 'After Hours Visor',
    image: 'visor.webp',
    description: 'A rounded wraparound visor with independent LEDs on the left and right. Try mixing the two colours below.',
    ledDemo: true,
    shopifyId: '10463538544779',
  },
];

const colours = [
  { name: 'Pink', hue: 320 },
  { name: 'Cyan', hue: 185 },
  { name: 'Blue', hue: 225 },
  { name: 'Green', hue: 125 },
  { name: 'Red', hue: 5 },
];

const catalog = document.querySelector('#catalog');
document.querySelector('#product-count').textContent =
  products.length === 1 ? '1 product' : `${products.length} products`;

for (const product of products) {
  const card = document.createElement('article');
  card.className = 'product';
  card.innerHTML = `
    <figure><img loading="lazy" width="1200" height="800">
    <figcaption>Product visualization</figcaption></figure>
    <div class="details"><h3></h3><p></p><p class="price">C$34.99</p><div class="purchase"></div></div>`;
  const image = card.querySelector('img');
  image.src = product.image;
  image.alt = product.name;
  const details = card.querySelector('.details');
  details.querySelector('h3').textContent = product.name;
  details.querySelector('p').textContent = product.description;
  if (product.ledDemo) attachLedDemo(card, image, details);
  catalog.append(card);
  if (product.shopifyId) attachCheckout(details.querySelector('.purchase'), product.shopifyId);
}

function attachLedDemo(card, image, details) {
  const alternate = image.cloneNode();
  alternate.alt = '';
  alternate.setAttribute('aria-hidden', 'true');
  const stage = document.createElement('div');
  stage.className = 'lighting';
  image.replaceWith(stage);
  stage.append(image, alternate);
  const demo = document.createElement('fieldset');
  demo.className = 'demo';
  demo.innerHTML = `<legend>Try the lighting</legend><div class="controls"></div>`;
  const sides = ['Left', 'Right'];
  const selects = sides.map((side, index) => {
    const label = document.createElement('label');
    label.textContent = side + ' LED';
    const select = document.createElement('select');
    for (const colour of colours) select.add(new Option(colour.name, colour.hue));
    select.selectedIndex = index;
    label.append(select);
    demo.querySelector('.controls').append(label);
    return select;
  });
  function update() {
    image.style.filter = `hue-rotate(${Number(selects[0].value) - 320}deg)`;
    alternate.style.filter = `hue-rotate(${Number(selects[1].value) - 185}deg)`;
    image.alt = `Visor lighting simulation with ${selects[0].selectedOptions[0].text} on the left and ${selects[1].selectedOptions[0].text} on the right`;
  }
  for (const select of selects) select.addEventListener('change', update);
  details.querySelector('.purchase').before(demo);
  update();
}

function attachCheckout(container, productId) {
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Checkout is being set up.';
  container.append(status);

  const storefront = window.ShopifyBuy;
  if (!storefront?.UI) return;

  // Shopify's public Storefront token is scoped to this sales channel.
  const client = storefront.buildClient({
    domain: 'zhwz1f-zq.myshopify.com',
    storefrontAccessToken: 'd2467426ad02550aac1ef817ef692b2e',
  });
  const button = document.createElement('div');
  container.append(button);
  storefront.UI.onReady(client)
    .then(ui => ui.createComponent('product', {
      id: productId,
      node: button,
      moneyFormat: 'C%24%7B%7Bamount%7D%7D',
      options: {
        product: {
          buttonDestination: 'checkout',
          contents: { img: false, imgWithCarousel: false, title: false, price: false, options: false },
          text: { button: 'Buy Now', outOfStock: 'Coming soon' },
          styles: {
            product: { 'text-align': 'left' },
            button: {
              'font-weight': '800',
              'border-radius': '0',
              'background-color': '#f6f4f4',
              color: '#171217',
              ':hover': { 'background-color': '#ff78d3', color: '#171217' },
              ':focus': { 'background-color': '#ff78d3', color: '#171217' },
            },
          },
        },
      },
    }))
    .then(() => { status.hidden = true; })
    .catch(() => {});
}
