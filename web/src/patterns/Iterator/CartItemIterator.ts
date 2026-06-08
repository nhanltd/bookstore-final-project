import { CartComponent } from '../Composite/ShoppingCart';

export interface IIterator<T> {
  hasNext(): boolean;
  next(): T;
  reset(): void;
}

export class CartItemIterator implements IIterator<CartComponent> {
  private index = 0;

  constructor(private items: CartComponent[]) {}

  hasNext(): boolean {
    return this.index < this.items.length;
  }

  next(): CartComponent {
    if (this.hasNext()) {
      return this.items[this.index++];
    }
    throw new Error('No more elements');
  }

  reset(): void {
    this.index = 0;
  }
}
