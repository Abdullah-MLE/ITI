package task1;

import javax.swing.JFrame;
import javax.swing.JLabel;
import java.awt.BorderLayout;

class SwingWindow  extends JFrame{
    JLabel timeLabel = new JLabel();
    SwingWindow(){}
    void showWindow(){
        timeLabel.setHorizontalAlignment(JLabel.CENTER);
        timeLabel.setText("wating...");
        
        this.add(timeLabel,BorderLayout.CENTER);
        this.setTitle("Date & Time Frame Application");
        this.setBounds(50,50,600,400);
        this.setVisible(true);
    }
}
