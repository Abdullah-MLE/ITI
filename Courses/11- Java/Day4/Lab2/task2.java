import java.util.function.Predicate;
public class task2 {
    static boolean containsOnlyLetters1(String text) {
        if (text.length() == 0) return false;

        for (int i = 0; i < text.length(); i++) {
            char letter = text.charAt(i);
            if (!Character.isLetter(letter)) return false;
        }
        return true;
    }

    static boolean containsOnlyLetters2(String text) {
        return text.matches("[a-zA-Z]+");
    }

    public static void main(String[] args) {
        System.out.println("Hello" + ": " + containsOnlyLetters1("Hello"));
        System.out.println("Hello123" + ": " + containsOnlyLetters1("Hello123"));
        System.out.println("Hello World" + ": " + containsOnlyLetters1("Hello World"));
        
        // Use a method reference to call containsOnlyLetters.
        Predicate<String> checker = task2::containsOnlyLetters2;
        
        System.out.println("Hello" + ": " + checker.test("Hello"));
        System.out.println("Hello123" + ": " + checker.test("Hello123"));
        System.out.println("Hello World" + ": " + checker.test("Hello World"));
    }
}