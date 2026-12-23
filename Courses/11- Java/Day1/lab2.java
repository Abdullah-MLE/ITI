/*
Lab:
• Create simple applications that performs the following actions:
	• Display a message to the command prompt.
	• Receives an input (as main arguments) and checks for its value and prints it back.
	• Receives two inputs (as main arguments) a number and a string and prints the string on different lines according to the given number.
*/
class Main {
  public static void main(String args[]) {
    // 1- Display a message to the command prompt.
    System.out.println("message!");
    
    // 2- Receives an input (as main arguments) and checks for its value and prints it back.
    if (args.length != 0){
      if (args[0].equals("hi")) System.out.println("hi back!");
      // 3- Receives two inputs (as main arguments) a number and a string and prints the string on     
      // different lines according to the given number.
      int num = Integer.parseInt(args[0]);
      String str = args[1];
      for (int i = 0; i < num; i++){
        System.out.println(str);
      }
    }

  }
}
