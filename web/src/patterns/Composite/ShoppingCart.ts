export interface CartComponent {
  getId(): number;
  getName(): string;
  getPrice(): number;
  getQuantity(): number;
  getTotal(): number;
}

export class CartItem implements CartComponent {
  constructor(
    private id: number,
    private name: string,
    private price: number,
    private quantity: number
  ) {}

  getId() { return this.id; }
  getName() { return this.name; }
  getPrice() { return this.price; }
  getQuantity() { return this.quantity; }
  getTotal() { return this.price * this.quantity; }
}

export class ShoppingCart implements CartComponent {
  private items: CartComponent[] = [];

  getId() { return -1; }
  getName() { return 'Shopping Cart'; }
  getPrice() { return 0; }
  
  getQuantity() {
    return this.items.reduce((sum, item) => sum + item.getQuantity(), 0);
  }
  
  getTotal() {
    return this.items.reduce((sum, item) => sum + item.getTotal(), 0);
  }

  addItem(item: CartComponent) {
    // Check if item already exists, if so increase quantity
    const existing = this.items.find(i => i.getId() === item.getId());
    if (existing && existing instanceof CartItem) {
      const idx = this.items.indexOf(existing);
      this.items[idx] = new CartItem(
        existing.getId(),
        existing.getName(),
        existing.getPrice(),
        existing.getQuantity() + item.getQuantity()
      );
    } else {
      this.items.push(item);
    }
  }

  removeItem(id: number) {
    this.items = this.items.filter(item => item.getId() !== id);
  }

  getItems(): CartComponent[] {
    return this.items;
  }

  clear() {
    this.items = [];
  }
}
