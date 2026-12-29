class Complex<T extends Number> {
    T real;
    T img;

    Complex(T real, T img) {
        this.real = real;
        this.img = img;
    }

    // ? means that the other complex number can be of any type that extends Number.
    Complex<Double> add(Complex<? extends Number> other) {
        double newReal = this.real.doubleValue() + other.real.doubleValue();
        double newimg = this.img.doubleValue() + other.img.doubleValue();
        return new Complex<Double>(newReal, newimg);
    }

    Complex<Double> subtract(Complex<? extends Number> other) {
        double newReal = this.real.doubleValue() - other.real.doubleValue();
        double newimg = this.img.doubleValue() - other.img.doubleValue();
        return new Complex<Double>(newReal, newimg);
    }

    void print() {
        System.out.println(real + " + " + img + "i");
    }
}

public class task2 {
    public static void main(String[] args) {
        Complex<Integer> first = new Complex<>(2, 5);
        Complex<Double> second = new Complex<>(21.2, 32.4);
        Complex<Float> therd = new Complex<>(21.2f, 32.4f);

        Complex<Double> sum1 = first.add(second);
        System.out.print("Sum1:        ");
        sum1.print();

        Complex<Double> sum2 = first.add(second);
        System.out.print("Sum2:        ");
        sum2.print();

        Complex<Double> difference = second.subtract(first);
        System.out.print("Difference: ");
        difference.print();
    }
}
