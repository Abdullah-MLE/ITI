package StreamsForStudents;

import java.util.Objects;
import java.util.Optional;

import static java.lang.System.out;
import static java.util.Comparator.comparing;
import static java.util.stream.Collectors.maxBy;

public class Exercise5 {

    public static void main(String[] args) {
        CountryDao countryDao = InMemoryWorldDao.getInstance();
        CityDao cityDao = InMemoryWorldDao.getInstance();

        // Highest populated capital city
        Optional<City> biggestCapital = countryDao.findAllCountries()
            .stream()
            .map(Country::getCapital)
            .map(cityDao::findCityById)
            .filter(Objects::nonNull)
            .collect(maxBy(comparing(City::getPopulation)));

        biggestCapital.ifPresent(out::println);
    }

}