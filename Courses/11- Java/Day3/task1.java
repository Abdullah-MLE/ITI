/*
Create your own exception class and write
down two other classes,
1- the first will contain three methods
throwing your newly created exception class 
2- and the second class will be calling the methods
that throws exception using the try-catch-finally block.

------------------------------------------------------
ok we need to create 3 clases:
  1- BankException class


*/

/**
 * MyException
 * my own exeption class
 * we use the extends keyword to make my custom
 *   class inhret from the Exceptoin interface
 * in the constructor we will call the parent constructor
 *   and pass the masge
 *   by calling super(mas) to initialize parent.
 */
class BankException extends Exception{
  public BankException(String mas){
    super(mas);
  }
  
}


/**
 * ClassOne
 */
class BankAccount {
  int balance = 0;

  public void setBalance(int balance) {
      this.balance = balance;
  }

  public String login(int id) throws BankException{
    if (id > 999){
      BankException ex = new BankException("Please enter corect user ID");
      throw ex;
    }
    return "login: welcome Ahmed!";
  }

  public String withdraw(int amount) throws BankException{
    if (amount > balance){
      BankException ex = new BankException("Your balance is not enough");
      throw ex;
    }
    balance -= amount;
    return "withdraw: Done, your new Balance is: " + balance;
  }

  public String transfer(String user, int amount) throws BankException{
    if (user == null){
      BankException ex = new BankException("the receiver name is missing");
      throw ex;
    }
    if (amount > balance){
      BankException ex = new BankException("Your balance is not enough");
      throw ex;
    }
    return "transfer: Done, " + amount + "$ has transferd to " + user;
  }

  
}
/**
 * task1
 */
public class task1 {

  public static void main(String[] args) {
    BankAccount obj1 = new BankAccount();

   try {
    System.out.println(obj1.login(2));
    obj1.setBalance(2500);
    System.out.println(obj1.withdraw(500));
    // System.out.println(obj1.withdraw(3000)); // Erorr
    System.out.println(obj1.transfer("user2", 1000));
    // System.out.println(obj1.transfer("user2", 5000)); // Erorr
    // System.out.println(obj1.transfer(null, 5000)); // Erorr
   } catch (BankException e) {
    System.out.println(e.getMessage());
   } 
  }
}