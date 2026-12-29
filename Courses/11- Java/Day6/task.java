// package 11- Java.Day6;
import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;
import java.util.Collections;

/**
 * WordDictionary
 */
class WordDictionary {
    private HashMap<Character, List<String>> dict;

    WordDictionary(HashMap<Character, List<String>> dict){
        this.dict = dict;
    }
    WordDictionary(List<String> list){
        this();
        addList(list);
    }
    WordDictionary(String word){
        this();
        addWord(word);
        
    }
    WordDictionary(){
        this.dict = new HashMap<>();
    }

    void printForChar(char c) {
        List<String> list = dict.get(c);
        for (String word : list) System.out.println(word);
    }
    void addWord(String word) {
        // empty or null words
        if (word == null || word.isEmpty()) return;

        char c = Character.toLowerCase(word.charAt(0));
        List<String> charList = dict.get(c);

        if (charList != null) {
            int index = Collections.binarySearch(charList, word);
            if (index < 0) {
                index = -(index + 1);
                charList.add(index, word);
            }
        } else {
            List<String> newList = new ArrayList<>();
            newList.add(word);
            dict.put(c, newList);
        }
    }

    void addList(List<String> list) {
        if (list == null || list.isEmpty()) return;

        for(int i = 0; i < list.size(); i++){
            addWord(list.get(i));
        }
    }

    @Override
    public String toString(){
        dict.forEach((chr, list) -> System.out.println(chr + ": " + list));
        return "";
    }

}

public class task {
    public static void main(String[] args) {
        WordDictionary myDict = new WordDictionary(List.of("hi", "by"));
        // WordDictionary myDict = new WordDictionary(List.of("hi", "by"));
        // WordDictionary myDict = new WordDictionary(List.of("hi", "by"));
        myDict.addWord("fog");
        myDict.addWord("apple");
        myDict.addWord("applee");
        myDict.addWord("bat");
        myDict.addWord("bat");
        myDict.addWord("cog");
        myDict.addWord("dpple");
        myDict.addWord("eat");
        // myDict.printForChar('a');
        System.out.println(myDict);
    }
}
