package StreamsForStudents;

import java.util.List;
import java.util.Comparator;
import java.util.Optional;

public class Exercise1 {
    public static void main(String[] args) {
        CountryDao countryDao = InMemoryWorldDao.getInstance();
        List<City> test = 
        countryDao
        .findAllCountries()
        .stream()
        .map(countrie -> countrie
            .getCities()
            .stream()
            .max(Comparator.comparing(city -> city.getPopulation()))
            .orElse(null))
        .toList();

        test.forEach(city -> System.out.println(city));


        // CountryDao countryDao = InMemoryWorldDao.getInstance();
        // List<City> highestPopulatedCities = countryDao
        // .findAllCountries()
        // .stream()
        // .map(country -> country
        //     .getCities()
        //     .stream()
        //     .reduce(null, (c1, c2) -> {
        //         if (c1 == null) return c2;
        //         return c1.getPopulation() > c2.getPopulation() ? c1 : c2;
        //     }))
        // .filter(city -> city != null)
        // .toList();
    
        // highestPopulatedCities.forEach(city -> System.out.println(city));
    }
}
