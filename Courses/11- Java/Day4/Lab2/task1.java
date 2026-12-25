interface strChecker {
    boolean check(String first, String second);
}

public class task1 {
    static String betterString(String first, String second, strChecker checker) {
        if (checker.check(first, second)) return first;
        return second;
    }

    public static void main(String[] args) {
        // longer string
        String longer = betterString("Java", "Programming",
            (s1, s2) -> s1.length() > s2.length());

                
        // alphabetically first.
        String alphabeticallyFirst = betterString("Java", "Programming",
            (s1, s2) -> s1.compareTo(s2) < 0);

        // shorter string
        String shorter = betterString("Java", "Programming",
            (s1, s2) -> s1.length() < s2.length());
                
        System.out.println("Longer: " + longer);
        System.out.println("Alphabetically: " + alphabeticallyFirst);
        System.out.println("shorter: " + shorter);
    }
}
