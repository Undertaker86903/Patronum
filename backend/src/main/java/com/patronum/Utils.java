package com.patronum;

import java.text.SimpleDateFormat;
import java.util.Date;

public class Utils {

    public static String formatDate(String d) {
        try {
            Date date = new SimpleDateFormat("yyyy-MM-dd").parse(d);
            return new SimpleDateFormat("dd/MM/yyyy").format(date);
        } catch (Exception e) {
            e.printStackTrace();
            return d;
        }
    }

    public static String formatDate2(Date d) {
        return new SimpleDateFormat("dd-MM-yyyy").format(d);
    }

    public static String slugify(String s) {
        return s.toLowerCase().replace(" ", "-");
    }

    public static boolean isEmpty(String s) {
        if (s == null) {
            return true;
        }
        if (s.equals("")) {
            return true;
        } else {
            return false;
        }
    }
}
