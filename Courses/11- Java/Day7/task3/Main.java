package task3;

public class Main{
    public static void main(String[] args) {
        SwingWindow app = new SwingWindow();
        app.showWindow();
        Thread timerThread = new Thread(new BouncesBall(app));
        timerThread.start();
    }
}