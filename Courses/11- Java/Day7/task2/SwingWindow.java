package task2;

import javax.swing.JFrame;
import javax.swing.JLabel;

class SwingWindow  extends JFrame{
    JLabel textLabel = new JLabel("Moving Text");
    SwingWindow(){}
    void showWindow(){
        textLabel.setBounds(100, 200, 150, 30);
        this.add(textLabel);
        this.setTitle("Moving Text");
        this.setBounds(50,50,600,400);
        this.setVisible(true);
    }
}
