import java.util.ArrayList;

// parent class
abstract class Shape {
    abstract void draw();
}

class Rectangle extends Shape {
    int width;
    int height;

    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    @Override
    void draw() {
        System.out.println("Rectangle" + " Width: " + width + " Height: " + height);
    }
}

class Circle extends Shape {
    int radius;

    Circle(int radius) {
        this.radius = radius;
    }

    @Override
    void draw() {
        System.out.println("Circle" + " Radius: " + radius);
    }
}

public class task1 {
    static <T extends Shape> void drawAll(ArrayList<T> list) {
        for (T shape : list) {
            shape.draw();
        }
    }

    public static void main(String[] args) {
        ArrayList<Circle> circles = new ArrayList<>();
        circles.add(new Circle(2));
        circles.add(new Circle(5));

        ArrayList<Rectangle> rectangles = new ArrayList<>();
        rectangles.add(new Rectangle(3, 4));
        rectangles.add(new Rectangle(6, 2));

        drawAll(circles);
        drawAll(rectangles);
    }
}