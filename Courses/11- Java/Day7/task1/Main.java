package task1;

public class Main{
    public static void main(String[] args) {
        SwingWindow app = new SwingWindow();
        app.showWindow();
        Thread timerThread = new Thread(new Timer(app));
        timerThread.start();
    }
}