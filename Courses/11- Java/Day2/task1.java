/*
Lab Exercise
• Given a sentence and a word, your task is that to count the number of
  occurrences of the given word in the string and print the number of occurrence of the word.
	1. Perform the above task using only methods of the String class (2 ways).
	2. Print the tokenizers as a specific word is the delimiter using StringTokenizer class
  "ITI develops people and ITI house of developers and ITI for people"
• Split a string represent an IP address.
*/

/*
--------------------------------------------------------------------------------------

*/
import java.util.ArrayList;
import java.util.StringTokenizer;
import java.util.Arrays;
import java.util.Collections;

class Main {
  /*
  1. Perform the above task using only methods of the String class (2 ways).
  - input: sentence, word
  - output: the number of the word in sentence
  - we will split the string into words and then compare every word with the given word
  */
  // way 1 using split & .equals()
  static int countWords1 (String sentence, String word) {
    String[] array = sentence.split(" ");
    int count = 0;
    for (int i = 0; i < array.length; i++){
      if (array[i].equals(word)) count ++;
    }
    return count;
  }

  // way 2: using index of " " & substring() & ArrayList 
  static int countWords2(String sentence, String word) {
    ArrayList<String> array = new ArrayList<>();
    int searchFrom = 0;
    int firstSpace = sentence.indexOf(' ', searchFrom);

    while (firstSpace != -1) {
        array.add(sentence.substring(searchFrom, firstSpace));
        searchFrom = firstSpace + 1;
        firstSpace = sentence.indexOf(' ', searchFrom);
    }

    // Add the final word after the last space
    if (searchFrom < sentence.length()) {
        array.add(sentence.substring(searchFrom));
    }

    int count = 0;
    for (int i = 0; i < array.size(); i++) {
        if (array.get(i).compareTo(word) == 0) {
            count++;
        }
    }
    
    return count;
}

  // way 3: using split & Collections.frequency()
  static int countWords3(String sentence, String word) {
    return Collections.frequency(Arrays.asList(sentence.split(" ")), word);
  }

  /*
 	2. Print the tokenizers as a specific word is the delimiter using StringTokenizer class
  - input: sentence, delimiters
  - output: newSentence
  - i will get the sentence and return it without the delimiters 
  */
  static StringTokenizer tokenizers (String sentence, String delimiters) {
    String r = sentence.replace(delimiters, "&");
    StringTokenizer st = new StringTokenizer(r, "&");
    return st;
  }
  
  // • Split a string represent an IP address.
  static String spiltIp (String ip) {
    String[] r = ip.split("\\.");
    
    return String.join("", r);
  }
  
  public static void main(String args[]) {
    int res1 = countWords1("ITI develops people and ITI house of developers and ITI for people", "ITI");
    System.out.println(res1);
    
    int res2 = countWords2("ITI develops people and ITI house of developers and ITI for people", "ITI");
    System.out.println(res2);

    int res3 = countWords3("ITI develops people and ITI house of developers and ITI for people", "ITI");
    System.out.println(res3);
    
    StringTokenizer res4 = tokenizers("ITI develops people and ITI house of developers and ITI for peoIple", "ITI ");
    while (res4.hasMoreTokens()) {
      System.out.println(res4.nextToken());
    }
    
    String res5 = spiltIp("123.123.43.44");
    System.out.println(res5);
  }
}
