/*
Lab:
• Develop an application that extracts the minimum and maximum of the elements of an array of 1000 element and compute the search running time.
• Rewrite the application to implement the binary search algorithm and compute the search running time.
Hint: Use System.currentTimeMillis() or System.nanoTime().
*/
class Main {
  static int[] bruteForce (int[] arr) {
    int min = arr[0];
    int max = arr[0];
    
    long start2 = System.nanoTime();
    
    for (int i = 1; i < arr.length; i++){
      if (arr[i] < min) min = arr[i];
      if (arr[i] > max) max = arr[i];
    }
    
    long end2 = System.nanoTime();
    System.out.println("The loop2 took " + (end2 - start2) + " nanoseconds");
    return new int[] {min, max};
  } 

  static String binaeySearch(int[] arr, int target) {
    int min = 0;
    int max = arr.length;
    
    long start = System.nanoTime();
    
    while(min < max){
      int mid = (min + max) / 2;
      // System.out.println("mid updatd");
      if (target < arr[mid]) max = mid - 1;
      else if (target > arr[mid]) min = mid + 1;
      if (target == arr[mid]) {
      long end = System.nanoTime();
      System.out.println("The loop took " + (end - start) + " nanoseconds");
      return "the target: " + target + "; was found at index: " + mid;
      }
    }
    return "the target: " + target + "; is't at the given array!!";
  } 
  
  public static void main(String args[]) {
    // initlizing an array lenth = 1000
    int[] arr = new int[1000];
    for (int i = 0; i < arr.length; i++) arr[i] = i;
    
    // long start = System.nanoTime();
    int[] BFres = bruteForce(arr);
    // long end = System.nanoTime();
    // System.out.println("The loop took " + (end - start) + " nanoseconds");
    System.out.println("min: " + BFres[0] + " max: " + BFres[1]);
    
    // long start2 = System.nanoTime();
    String BSres = binaeySearch(arr, 999);
    // long end2 = System.nanoTime();
    // System.out.println("The loop2 took " + (end2 - start2) + " nanoseconds");
    System.out.println(BSres);
  }
}
