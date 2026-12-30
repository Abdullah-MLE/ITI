package task2;

import java.lang.Thread;

class MovingText implements Runnable{
    SwingWindow app;
    int pos = 0;
    MovingText(SwingWindow app){
        this.app = app;
    }

    @Override
    public void run(){
        while(true){
            try {
                Thread.sleep(10);
                pos = (pos + 5)%500;
                app.textLabel.setBounds(pos, 200, 150, 30);
                // System.out.println(pos);
            } catch (Exception e) {
                System.out.println(e);
            }
        }
    }
}
