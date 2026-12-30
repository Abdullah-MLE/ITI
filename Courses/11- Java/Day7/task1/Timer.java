package task1;

import java.lang.Thread;
import java.util.Date;

class Timer implements Runnable{
    SwingWindow app;
    Date d = new Date();
    Timer(SwingWindow app){
        this.app = app;
    }

    @Override
    public void run(){
        while(true){
            d = new Date();
            app.timeLabel.setText(d.toString());
            try {
                Thread.sleep(1000);
            } catch (Exception e) {
                System.out.println(e);
            }
        }
    }
}
