public class task2 {
    static boolean containsOnlyLetters(String text) {
        if (text.length() == 0) return false;

        for (int i = 0; i < text.length(); i++) {
            char letter = text.charAt(i);
            if (!Character.isLetter(letter)) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println("Hello" + ": " + containsOnlyLetters("Hello"));
        System.out.println("Hello123" + ": " + containsOnlyLetters("Hello123"));
        System.out.println("Hello World" + ": " + containsOnlyLetters("Hello World"));
    }
}
