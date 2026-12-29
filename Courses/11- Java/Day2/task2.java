/*
• Develop an application to convert temperature from Centigrade to Fahrenheit using Function<T,R>
• Use the interfaces in java.util.function to build an application that
  defines the roots of the quadratic equation (\(ax^2 + bx + c = 0\))
  and the roots could be computed by the following formula (\(x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}\))
*/
import java.util.function.Function;

// task 1, way 1
@FunctionalInterface
interface MyFirstFunctionalInterface {
  public double convert(double centigrade);
}

class MyClass implements MyFirstFunctionalInterface {
  @Override
  public double convert(double centigrade){
    return (centigrade * 9/5) + 32;
  };
}

// task 2

class Main {
  public static void main(String args[]) {
    // task 1, way 2  
    Function<Double, Double> convert = new Function<Double, Double>() {
        @Override
        public Double apply(Double celsius) {
        return (celsius * 9 / 5) + 32;
      }
    };
    MyClass obj1 = new MyClass();
    double res1 = obj1.convert(99);
    System.out.println(res1);
    
    double res2 = convert.apply(99.0);
    System.out.println(res2);
    
  }
}
